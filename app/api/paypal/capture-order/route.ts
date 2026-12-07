import { currentUser } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { creditPurchases, db, users } from "@/db";
import { getPayPalAccessToken, paypalRequest } from "@/lib/paypal";

type PayPalOrder = {
    id: string;
    status: string;
    purchase_units?: Array<{
        custom_id?: string;
        payments?: {
            captures?: Array<{
                status: string;
                amount: { currency_code: string; value: string };
            }>;
        };
    }>;
};

async function getAccountCredits(userEmail: string) {
    const [account] = await db.select({ usageCredits: users.usageCredits })
        .from(users)
        .where(eq(users.email, userEmail));
    return account?.usageCredits ?? null;
}

export async function POST(req: NextRequest) {
    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    if (!userEmail) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const orderId = typeof body?.orderId === "string" ? body.orderId : "";
    if (!orderId) {
        return NextResponse.json({ error: "PayPal order ID is required" }, { status: 400 });
    }

    const [purchase] = await db
        .select()
        .from(creditPurchases)
        .where(and(
            eq(creditPurchases.paypalOrderId, orderId),
            eq(creditPurchases.userEmail, userEmail),
        ));
    if (!purchase) {
        return NextResponse.json({ error: "Purchase not found" }, { status: 404 });
    }
    if (purchase.status === "captured") {
        return NextResponse.json({ usageCredits: await getAccountCredits(userEmail) });
    }
    if (purchase.status !== "pending") {
        return NextResponse.json({ error: "This purchase cannot be captured" }, { status: 409 });
    }

    try {
        const accessToken = await getPayPalAccessToken();
        let paypalOrder: PayPalOrder;
        try {
            paypalOrder = await paypalRequest<PayPalOrder>(
                `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
                accessToken,
                { method: "POST", requestId: `capture-${purchase.id}`, body: {} },
            );
        } catch (captureError) {
            paypalOrder = await paypalRequest<PayPalOrder>(
                `/v2/checkout/orders/${encodeURIComponent(orderId)}`,
                accessToken,
            );
            if (paypalOrder.status !== "COMPLETED") {
                throw captureError;
            }
        }

        const unit = paypalOrder.purchase_units?.[0];
        const capture = unit?.payments?.captures?.[0];
        if (
            paypalOrder.id !== orderId ||
            paypalOrder.status !== "COMPLETED" ||
            unit?.custom_id !== purchase.id ||
            capture?.status !== "COMPLETED" ||
            capture.amount.currency_code !== "USD" ||
            capture.amount.value !== purchase.amount
        ) {
            return NextResponse.json({ error: "PayPal payment could not be verified" }, { status: 400 });
        }

        const usageCredits = await db.transaction(async (tx) => {
            const [capturedPurchase] = await tx
                .update(creditPurchases)
                .set({ status: "captured", capturedAt: new Date() })
                .where(and(
                    eq(creditPurchases.id, purchase.id),
                    eq(creditPurchases.status, "pending"),
                ))
                .returning({ id: creditPurchases.id });

            if (!capturedPurchase) {
                const [current] = await tx
                    .select({ status: creditPurchases.status })
                    .from(creditPurchases)
                    .where(eq(creditPurchases.id, purchase.id));
                if (current?.status === "captured") {
                    const [account] = await tx
                        .select({ usageCredits: users.usageCredits })
                        .from(users)
                        .where(eq(users.email, userEmail));
                    return account?.usageCredits ?? null;
                }
                throw new Error("Purchase was not in a capturable state");
            }

            const [account] = await tx
                .update(users)
                .set({ usageCredits: sql`${users.usageCredits} + ${purchase.credits}` })
                .where(eq(users.email, userEmail))
                .returning({ usageCredits: users.usageCredits });

            if (!account) {
                throw new Error("User account not found while crediting PayPal purchase");
            }
            return account.usageCredits;
        });

        if (usageCredits === null) {
            throw new Error("Purchase was captured but user credits could not be loaded");
        }

        return NextResponse.json({ usageCredits });
    } catch (error) {
        console.error("Could not capture PayPal order", error);
        return NextResponse.json(
            { error: "PayPal payment could not be completed. Please contact support if you were charged." },
            { status: 502 },
        );
    }
}
