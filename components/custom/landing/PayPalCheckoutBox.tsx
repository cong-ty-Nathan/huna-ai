"use client";

import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import type { CreditPackId } from "./credit-packs";

export default function PayPalCheckoutBox({ packId }: { packId: CreditPackId }) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();

  function choosePack() {
    const billingUrl = `/dashboard/billing?pack=${encodeURIComponent(packId)}`;
    if (isSignedIn) {
      router.push(billingUrl);
      return;
    }

    router.push(`/sign-in?redirect_url=${encodeURIComponent(billingUrl)}`);
  }

  return (
    <button
      type="button"
      onClick={choosePack}
      disabled={!isLoaded}
      className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#ffc439] px-4 text-sm font-bold text-[#202020] transition hover:bg-[#f5b923] disabled:cursor-wait disabled:opacity-70"
    >
      {isLoaded ? "Choose pack" : "Loading..."}
      <ArrowRight className="size-4" />
    </button>
  );
}
