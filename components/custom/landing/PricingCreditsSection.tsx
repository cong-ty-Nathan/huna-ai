import { Check, Sparkles } from "lucide-react";

import PayPalCheckoutBox from "./PayPalCheckoutBox";
import { creditPacks } from "./credit-packs";

export default function PricingCreditsSection() {
  return (
    <section id="pricing" className="scroll-mt-24 px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800"><Sparkles className="size-3.5" /> Buy Credits</p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Choose the right pack for you</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Pay once and use your Credits whenever you need them. Credits never expire and are only deducted when a task completes successfully.</p>
          </div>
          <p className="text-sm text-slate-500">All prices are shown in USD</p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {creditPacks.map((pack) => (
            <article key={pack.id} className={`relative flex flex-col rounded-3xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${pack.popular ? "border-emerald-500 ring-2 ring-emerald-500/15" : "border-slate-200"}`}>
              {pack.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-700 px-3 py-1 text-[11px] font-semibold text-white shadow-sm">Most popular</span>}
              <div className="mt-2 flex items-start justify-between gap-2">
                <div><h3 className="font-semibold text-slate-950">{pack.name}</h3><p className="mt-1 text-xs text-slate-500">One-time purchase</p></div>
                {pack.popular && <Sparkles className="size-4 text-emerald-600" />}
              </div>
              <p className="mt-6 text-4xl font-semibold tracking-tight text-slate-950">${pack.price}<span className="ml-1 text-sm font-medium text-slate-400">USD</span></p>
              <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                <p className="text-2xl font-semibold tracking-tight text-emerald-800">{pack.credits.toLocaleString("en-US")} <span className="text-sm font-medium">Credits</span></p>
                <div className="mt-3 space-y-2 text-xs text-slate-600">
                  <p className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> ~{pack.standardTasks.toLocaleString("en-US")} standard tasks</p>
                  <p className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> ~{pack.webSearchTasks.toLocaleString("en-US")} web search tasks</p>
                  <p className="flex items-start gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-emerald-600" /> ~{pack.dailyTasks.toLocaleString("en-US")} recurring daily tasks</p>
                </div>
              </div>
              <div className="mt-auto">
                <PayPalCheckoutBox packId={pack.id} />
              </div>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-5 text-slate-500">
          Standard tasks: 5 Credits · tasks using browser_search: 25 Credits · recurring daily tasks: 40 Credits. Any transaction fees and payment terms are subject to PayPal's policies and our Terms of Service.
        </p>
      </div>
    </section>
  );
}
