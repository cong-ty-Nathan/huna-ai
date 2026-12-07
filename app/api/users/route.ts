import { db, users } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST() {
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email) {
        return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    await db
        .insert(users)
        .values({ name: user.fullName, email })
        .onConflictDoNothing({ target: users.email });

    const userResult = await db.select().from(users).where(eq(users.email, email));
    if (!userResult[0]) {
        return NextResponse.json({ error: "Could not load user account" }, { status: 500 });
    }

    return NextResponse.json(userResult[0]);
}
