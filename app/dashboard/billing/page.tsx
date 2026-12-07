import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import BillingCheckout from "@/components/custom/dashboard/BillingCheckout";
import { db, users } from "@/db";
import { paypalEnvironment } from "@/lib/paypal";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ pack?: string }>;
}) {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email) {
    redirect("/sign-in?redirect_url=%2Fdashboard%2Fbilling");
  }

  await db
    .insert(users)
    .values({ name: user.fullName, email })
    .onConflictDoNothing({ target: users.email });
  const [account] = await db.select().from(users).where(eq(users.email, email));
  if (!account) {
    throw new Error("Could not load billing account");
  }

  const params = await searchParams;
  return (
    <main className="min-h-screen bg-[#0b0b0c] px-5 py-10 sm:px-8">
      <BillingCheckout
        usageCredits={account.usageCredits ?? 0}
        selectedPackId={params.pack}
        paypalEnvironment={paypalEnvironment}
      />
    </main>
  );
}
