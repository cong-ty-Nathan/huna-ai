import { AgentConfig, db, users } from "@/db";
import type { NewCreatedAgent } from "@/components/custom/agents/CreateAgent";
import { debitCredits, getTaskCreditCost } from "@/lib/credits";
import { executeAgent } from "@/lib/execute-agent";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 300;

function getAgentSchedule(value: unknown): NewCreatedAgent["schedule"] {
    const stored = value && typeof value === "object"
        ? value as Record<string, unknown>
        : {};
    const scheduleTypes = ["once", "recurring", "cron", "manual"] as const;
    const frequencies = ["daily", "hourly", "weekly", "monthly"] as const;

    return {
        type: scheduleTypes.find((type) => type === stored.type) ?? "manual",
        frequency: frequencies.find((frequency) => frequency === stored.frequency) ?? "daily",
        time: typeof stored.time === "string" ? stored.time : "",
        timezone: typeof stored.timezone === "string" ? stored.timezone : undefined,
    };
}

export async function POST(req: NextRequest) {
    try {
        const user = await currentUser();
        const userEmail = user?.primaryEmailAddress?.emailAddress;
        if (!userEmail) {
            return NextResponse.json({ error: "Authentication required" }, { status: 401 });
        }

        const body = await req.json();
        const agentId =
            typeof body?.agentId === "string"
                ? body.agentId
                : typeof body?.agentConfig?.agentId === "string"
                    ? body.agentConfig.agentId
                    : "";
        const input = typeof body?.input === "string" ? body.input : "";
        if (!agentId || !input.trim()) {
            return NextResponse.json({ error: "Agent and task input are required" }, { status: 400 });
        }

        const [agentConfig, account] = await Promise.all([
            db
                .select()
                .from(AgentConfig)
                .where(and(eq(AgentConfig.agentId, agentId), eq(AgentConfig.userEmail, userEmail)))
                .then((rows) => rows[0]),
            db.select().from(users).where(eq(users.email, userEmail)).then((rows) => rows[0]),
        ]);

        if (!agentConfig) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }
        if (!account) {
            return NextResponse.json({ error: "User account not found" }, { status: 404 });
        }

        const executableAgent = {
            id: agentConfig.id,
            userEmail,
            agentId: agentConfig.agentId,
            name: agentConfig.name ?? "",
            agentImage: agentConfig.agentImage ?? "",
            description: agentConfig.description ?? "",
            instructions: agentConfig.instructions ?? "",
            objective: agentConfig.objective ?? "",
            tools: agentConfig.tools,
            skills: Array.isArray(agentConfig.skills) ? agentConfig.skills as string[] : [],
            schedule: getAgentSchedule(agentConfig.schedule),
            status: agentConfig.status ?? "active",
            outputFormat: agentConfig.outputFormat ?? "",
            composioSessionId: agentConfig.composioSessionId ?? "",
            createdAt: String(agentConfig.createdAt ?? ""),
        };

        const baseCost = getTaskCreditCost(executableAgent, false);
        if ((account.usageCredits ?? 0) < baseCost) {
            return NextResponse.json(
                { error: "Not enough credits to run this task", usageCredits: account.usageCredits ?? 0 },
                { status: 402 },
            );
        }

        const result = await executeAgent({
            agentConfig: executableAgent,
            userEmail,
            input,
        });
        if (result.finalOutput === undefined || result.finalOutput === null) {
            return NextResponse.json({ error: "Agent did not return a successful result" }, { status: 502 });
        }

        const cost = getTaskCreditCost(executableAgent, result.usedBrowserSearch);
        const remainingCredits = await debitCredits(userEmail, cost);
        if (remainingCredits === null) {
            return NextResponse.json(
                { error: "Not enough credits to complete this task", usageCredits: 0 },
                { status: 402 },
            );
        }

        return NextResponse.json({
            success: true,
            finalOutput: result.finalOutput,
            creditsCharged: cost,
            usageCredits: remainingCredits,
        });
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("Not enough credits")) {
            return NextResponse.json({ error: error.message }, { status: 402 });
        }
        console.error("Agent run failed", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Agent run failed" },
            { status: 500 },
        );
    }
}
