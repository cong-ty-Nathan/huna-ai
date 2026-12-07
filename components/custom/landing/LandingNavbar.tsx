"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { ArrowRight, Coins } from "lucide-react";
import Link from "next/link";

import { UserDetailContext } from "@/context/UserDetailContext";
import { useContext, useEffect, useState } from "react";

export default function LandingNavbar() {
  const { userDetail } = useContext(UserDetailContext);
  const { isLoaded, isSignedIn } = useAuth();
  const [hasMounted, setHasMounted] = useState(false);
  const usageCredits = userDetail?.usageCredits;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#fbfcfa]/90 px-5 backdrop-blur-xl sm:px-8">
      <nav aria-label="Main navigation" className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-5">
        <Link href="/" className="inline-flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center  text-white">
            <img src='/huna-svg.svg' alt='huna-ai' />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-950">Huna<span className="text-emerald-700">AI</span></span>
        </Link>
        <div className="hidden items-center gap-8 md:flex">
          <a href="#features" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">Features</a>
          <a href="#integrations" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">Integrations</a>
          <a href="#pricing" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">Credit pricing</a>
          <a href="#faq" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">FAQ</a>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasMounted && isLoaded && isSignedIn && (
            <>
              <a href="#pricing" className="hidden items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 sm:inline-flex">
                <Coins className="size-3.5" />
                {typeof usageCredits === "number" ? `${usageCredits.toLocaleString("en-US")} Credits` : "Loading Credits"}
              </a>
              <Link href="/dashboard" className="hidden text-sm font-medium text-slate-600 hover:text-slate-950 sm:block">Dashboard</Link>
              <a href="#pricing" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white transition hover:bg-emerald-800 sm:hidden">Buy Credits</a>
              <UserButton />
            </>
          )}
          {hasMounted && isLoaded && !isSignedIn && (
            <>
              <Link href="/sign-in" className="hidden px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-emerald-700 sm:inline-flex">Sign in</Link>
              <Link href="/sign-up" className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800">
                Get started <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>
      </nav>
      <div className="mx-auto flex max-w-7xl gap-5 overflow-x-auto pb-3 md:hidden">
        <a href="#features" className="whitespace-nowrap text-xs font-medium text-slate-600">Features</a>
        <a href="#integrations" className="whitespace-nowrap text-xs font-medium text-slate-600">Integrations</a>
        <a href="#pricing" className="whitespace-nowrap text-xs font-medium text-slate-600">Credit pricing</a>
        <a href="#faq" className="whitespace-nowrap text-xs font-medium text-slate-600">FAQ</a>
      </div>
    </header>
  );
}
