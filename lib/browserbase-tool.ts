import Browserbase from "@browserbasehq/sdk";
import { tool } from "@openai/agents";
import z from "zod";

async function researchWithBrowserbase(task: string) {
    const apiKey = process.env.BROWSERBASE_API_KEY;
    const agentId = process.env.BROWSERBASE_AGENT_ID;

    if (!apiKey || !agentId) {
        throw new Error("Missing BROWSERBASE_API_KEY or BROWSERBASE_AGENT_ID");
    }

    const bb = new Browserbase({ apiKey });

    const { runId } = await bb.agents.runs.create({
        agentId,
        task, // Dùng đúng task do agent truyền vào
        browserSettings: { proxies: true },
    });

    const deadline = Date.now() + 1000 * 60 * 3; // 3 phút để an toàn hơn maxDuration 300s
    const terminal = ["COMPLETED", "FAILED", "STOPPED", "TIMED_OUT"];

    while (Date.now() < deadline) {
        const run = await bb.agents.runs.retrieve(runId);
        if (terminal.includes(run.status)) {
            return {
                runId,
                status: run.status,
                result: run.result,
            };
        }

        await new Promise((resolve) => setTimeout(resolve, 3000));
    }

    throw new Error("Timeout: The Browserbase run did not complete within 3 minutes.");
}

export function createBrowserbaseTool(onCall?: () => void | Promise<void>) {
    return tool({
    name: "browser_search",
    description:
        "Use this tool to browse live websites or research up-to-date web information in read-only mode.",
    parameters: z.object({
        task: z
            .string()
            .min(10)
            .describe("Detailed read-only browser research task to execute"),
    }),
    async execute({ task }) {
        await onCall?.();
        try {
            const data = await researchWithBrowserbase(task);
            return JSON.stringify(data);
        } catch (error) {
            return JSON.stringify({
                status: "ERROR",
                message: error instanceof Error ? error.message : "Unknown browserbase error",
            });
        }
    },
    });
}

export const browserbaseTool = createBrowserbaseTool();