import { db, users } from "@/db";
import { and, eq, gte, sql } from "drizzle-orm";

type CreditTaskConfig = {
    schedule?: {
        type?: string;
        frequency?: string;
    } | null;
};

export function getTaskCreditCost(
    agentConfig: CreditTaskConfig,
    usedBrowserSearch: boolean,
) {
    if (
        agentConfig.schedule?.type === "recurring" &&
        agentConfig.schedule.frequency === "daily"
    ) {
        return 40;
    }

    return usedBrowserSearch ? 25 : 5;
}

export async function debitCredits(userEmail: string, amount: number) {
    const updatedUser = await db
        .update(users)
        .set({ usageCredits: sql`${users.usageCredits} - ${amount}` })
        .where(
            and(
                eq(users.email, userEmail),
                gte(users.usageCredits, amount),
            ),
        )
        .returning({ usageCredits: users.usageCredits });

    return updatedUser[0]?.usageCredits ?? null;
}
