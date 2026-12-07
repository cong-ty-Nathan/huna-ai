import type { NewCreatedAgent } from "@/components/custom/agents/CreateAgent";
import { AgentConfig, AgentRun, db, users } from "@/db";

import { executeAgent } from "@/lib/execute-agent";
import { getTaskCreditCost } from "@/lib/credits";
import { and, asc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { inngest } from "./client";
import { calculateNextDailyRun } from "@/lib/schedule-agent";

export const ProcessScheduledAgent = inngest.createFunction(
    {
        id: "process-scheduled-agent-runs",
        // Run this scheduler every 5 minutes to pick pending agent jobs.
        triggers: [{ cron: "*/5 * * * *" }],
    },
    async ({ step }) => {
        const now = new Date();

        // Step 1: Load scheduled agent runs whose execution time has arrived.
        const dueRuns = await step.run("load-due-agent-runs", async () => {
            return await db
                .select({
                    run: AgentRun,
                    agentConfig: AgentConfig,
                })
                .from(AgentRun)
                .innerJoin(
                    AgentConfig,
                    eq(AgentRun.agentId, AgentConfig.agentId),
                )
                .where(
                    and(
                        eq(AgentRun.status, "scheduled"),
                        lte(AgentRun.scheduledFor, now),
                        or(
                            eq(AgentConfig.status, "active"),
                            isNull(AgentConfig.status),
                        ),
                    ),
                )
                .orderBy(asc(AgentRun.scheduledFor))
                .limit(10);
        });

        const results = [];

        for (const { run, agentConfig } of dueRuns) {
            try {
                // Step 2: Atomically claim the run so overlapping cron ticks skip it.
                const startedRun = await step.run(
                    `mark-run-started-${run.id} `,
                    async () => {
                        const result = await db
                            .update(AgentRun)
                            .set({
                                status: "running",
                                queuedAt: now,
                                startedAt: new Date(),
                            })
                            .where(
                                and(
                                    eq(AgentRun.id, run.id),
                                    eq(AgentRun.status, "scheduled"),
                                ),
                            )
                            .returning();

                        return result[0] ?? null;
                    },
                );

                // Step 3: If another worker already claimed this run, skip it safely.
                if (!startedRun) {
                    results.push({
                        runId: run.id,
                        agentId: run.agentId,
                        status: "skipped",
                    });
                    continue;
                }

                // Step 4: Execute the agent using the existing project agent runner.
                const output = await step.run(`execute-agent-${run.id} `, async () => {
                    // Normalize nullable DB fields into the stricter UI agent config type.
                    const executableAgentConfig: NewCreatedAgent = {
                        id: agentConfig.id,
                        userEmail: agentConfig.userEmail ?? run.userEmail,
                        agentId: agentConfig.agentId,
                        name: agentConfig.name ?? "",
                        agentImage: agentConfig.agentImage ?? "",
                        description: agentConfig.description ?? "",
                        instructions: agentConfig.instructions ?? "",
                        objective: agentConfig.objective ?? "",
                        tools: agentConfig.tools,
                        skills: Array.isArray(agentConfig.skills)
                            ? (agentConfig.skills as string[])
                            : [],
                        schedule: (agentConfig.schedule ?? {
                            type: "manual",
                        }) as NewCreatedAgent["schedule"],
                        outputFormat: agentConfig.outputFormat ?? "",
                        status: agentConfig.status ?? "active",
                        createdAt: String(agentConfig.createdAt),
                        composioSessionId: agentConfig.composioSessionId ?? "",
                    };

                    return await executeAgent({
                        agentConfig: executableAgentConfig,
                        userEmail: run.userEmail,
                        input: executableAgentConfig.objective,
                    });
                });

                // Step 5: Charge successful runs and persist completion atomically.
                const chargedAndCompleted = await step.run(`charge-and-complete-${run.id}`, async () => {
                    const cost = getTaskCreditCost(
                        {
                            schedule: (agentConfig.schedule ?? null) as {
                                type?: string;
                                frequency?: string;
                            } | null,
                        },
                        output.usedBrowserSearch,
                    );

                    return db.transaction(async (tx) => {
                        const debit = await tx
                            .update(users)
                            .set({ usageCredits: sql`${users.usageCredits} - ${cost}` })
                            .where(
                                and(
                                    eq(users.email, run.userEmail),
                                    gte(users.usageCredits, cost),
                                ),
                            )
                            .returning({ usageCredits: users.usageCredits });

                        if (!debit.length) {
                            await tx
                                .update(AgentRun)
                                .set({
                                    status: "failed",
                                    error: "Not enough credits to run this scheduled task.",
                                    completedAt: new Date(),
                                })
                                .where(and(eq(AgentRun.id, run.id), eq(AgentRun.status, "running")));
                            return false;
                        }

                        const completedRun = await tx
                            .update(AgentRun)
                            .set({
                                status: "completed",
                                output: { finalOutput: output.finalOutput },
                                completedAt: new Date(),
                            })
                            .where(and(eq(AgentRun.id, run.id), eq(AgentRun.status, "running")))
                            .returning({ id: AgentRun.id });

                        if (!completedRun.length) {
                            throw new Error(`Scheduled run ${run.id} was no longer running`);
                        }

                        return true;
                    });
                });

                if (!chargedAndCompleted) {
                    results.push({
                        runId: run.id,
                        agentId: run.agentId,
                        status: "failed",
                        error: "Not enough credits to run this scheduled task.",
                    });
                    continue;
                }

                const schedule = agentConfig.schedule as {
                    type?: string;
                    frequency?: string;
                    time?: string;
                    timezone?: string;
                } | null;

                // Step 6: For daily recurring agents, create the next scheduled run.
                if (
                    schedule?.type === "recurring" &&
                    schedule.frequency === "daily" &&
                    schedule.time
                ) {
                    await step.run(`schedule-next-run-${run.id} `, async () => {
                        const timezone =
                            schedule.timezone ?? run.timezone ?? "UTC";

                        const nextRun = calculateNextDailyRun({
                            time: schedule.time!,
                            timezone,
                            after: new Date(run.scheduledFor),
                        });

                        await db.transaction(async (tx) => {
                            const [currentAgent] = await tx
                                .select({ status: AgentConfig.status })
                                .from(AgentConfig)
                                .where(eq(AgentConfig.agentId, run.agentId))
                                .for("update");

                            if (
                                !currentAgent ||
                                (currentAgent.status ?? "active").toLowerCase() !== "active"
                            ) {
                                return;
                            }

                            await tx
                                .insert(AgentRun)
                                .values({
                                    agentId: run.agentId,
                                    userEmail: run.userEmail,
                                    scheduledFor: nextRun,
                                    timezone,
                                    status: "scheduled",
                                })
                                .onConflictDoNothing();
                        });
                    });
                }

                // Step 7: Track the run result for the Inngest execution summary.
                results.push({
                    runId: run.id,
                    agentId: run.agentId,
                    status: "completed",
                });
            } catch (error) {
                const message =
                    error instanceof Error ? error.message : "Unknown error";

                // Step 8: Persist failures so the run does not stay stuck as running.
                await step.run(`mark-run-failed-${run.id} `, async () => {
                    await db
                        .update(AgentRun)
                        .set({
                            status: "failed",
                            error: message,
                            completedAt: new Date(),
                        })
                        .where(eq(AgentRun.id, run.id));
                });

                // Step 9: Include failure details in the Inngest execution summary.
                results.push({
                    runId: run.id,
                    agentId: run.agentId,
                    status: "failed",
                    error: message,
                });
            }
        }

        // Step 10: Return a compact summary for Inngest logs and observability.
        return {
            processed: results.length,
            results,
        };
    },
);

// Keep the existing API route import working while using the clearer function name above.
export const processTask = ProcessScheduledAgent;

