import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { creditPacks } from "@/components/custom/landing/credit-packs";
import { creditPurchases, db, users } from "@/db";
import { getPayPalAccessToken, paypalEnvironment, paypalRequest } from "@/lib/paypal";

type CreatedOrder = {
    id: string;
};

export async function POST(req: NextRequest) {
    const user = await currentUser();
    const userEmail = user?.primaryEmailAddress?.emailAddress;
    if (!userEmail) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const pack = creditPacks.find((item) => item.id === body?.packId);
    if (!pack) {
        return NextResponse.json({ error: "Invalid credit pack" }, { status: 400 });
    }

    await db
        .insert(users)
        .values({ name: user.fullName, email: userEmail })
        .onConflictDoNothing({ target: users.email });

    const [purchase] = await db
        .insert(creditPurchases)
        .values({
            userEmail,
            packId: pack.id,
            credits: pack.credits,
            amount: pack.price.toFixed(2),
        })
        .returning({ id: creditPurchases.id });

    try {
        const accessToken = await getPayPalAccessToken();
        const order = await paypalRequest<CreatedOrder>(
            "/v2/checkout/orders",
            accessToken,
            {
                method: "POST",
                requestId: purchase.id,
                body: {
                    intent: "CAPTURE",
                    purchase_units: [
                        {
                            custom_id: purchase.id,
                            description: `${pack.name} - ${pack.credits} Huna AI Credits`,
                            amount: {
                                currency_code: "USD",
                                value: pack.price.toFixed(2),
                            },
                        },
                    ],
                },
            },
        );

        await db
            .update(creditPurchases)
            .set({ paypalOrderId: order.id })
            .where(eq(creditPurchases.id, purchase.id));

        return NextResponse.json({ orderId: order.id, environment: paypalEnvironment });
    } catch (error) {
        await db
            .update(creditPurchases)
            .set({ status: "failed" })
            .where(eq(creditPurchases.id, purchase.id));

        console.error("Could not create PayPal order", error);
        return NextResponse.json(
            { error: "PayPal is unavailable. Please try again later." },
            { status: 502 },
        );
    }
}
