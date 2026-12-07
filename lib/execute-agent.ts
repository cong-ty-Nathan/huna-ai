import { NewCreatedAgent } from "@/components/custom/agents/CreateAgent";
import { buildAgent } from "./buildAgent";
import { run } from "@openai/agents";
import { db, users } from "@/db";
import { eq } from "drizzle-orm";
import { getTaskCreditCost } from "./credits";

export async function executeAgent({
    agentConfig,
    userEmail,
    input,
}: {
    agentConfig: NewCreatedAgent,
    userEmail: string,
    input: string,
}) {
    if ((agentConfig.status ?? "").toLowerCase() !== "active") {
        throw new Error("Agent is not active. Please activate the agent before executing.");
    }

    const minimumCost = getTaskCreditCost(agentConfig, false);
    const [account] = await db
        .select({ usageCredits: users.usageCredits })
        .from(users)
        .where(eq(users.email, userEmail));
    if (!account || (account.usageCredits ?? 0) < minimumCost) {
        throw new Error("Not enough credits to run this task.");
    }

    let usedBrowserSearch = false;
    const agent = await buildAgent(agentConfig, userEmail, async () => {
        const browserTaskCost = getTaskCreditCost(agentConfig, true);
        const [currentAccount] = await db
            .select({ usageCredits: users.usageCredits })
            .from(users)
            .where(eq(users.email, userEmail));
        if (!currentAccount || (currentAccount.usageCredits ?? 0) < browserTaskCost) {
            throw new Error("Not enough credits to use browser_search for this task.");
        }
        usedBrowserSearch = true;
    });

    const result = await run(agent,input?.trim() || agentConfig.objective);

    return {
        finalOutput: result?.finalOutput,
        usedBrowserSearch,
    }
}