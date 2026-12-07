import LandingNavbar from "@/components/custom/landing/LandingNavbar";
import PricingCreditsSection from "@/components/custom/landing/PricingCreditsSection";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  Clock3,
  Globe2,
  LockKeyhole,
  MessageCircle,
  Play,
  Search,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";

const consumption = [
  {
    name: "Chat with an Agent",
    description: "Based on the task type and tools used",
    tiers: [
      { label: "Standard task", cost: "5 Credits / run" },
      { label: "Task using browser_search", cost: "25 Credits / run" },
    ],
    icon: Bot,
    tone: "mint",
  },
  {
    name: "Daily Automated Task",
    description: "Charged only when a task completes successfully",
    tiers: [
      { label: "Standard task", cost: "5 Credits" },
      { label: "Task using browser_search", cost: "25 Credits" },
      { label: "Recurring daily task", cost: "40 Credits" },
    ],
    icon: Workflow,
    tone: "lavender",
  },
];

const faqs = [
  {
    question: "Will I be charged Credits if a task fails?",
    answer:
      "No. Credits are deducted only for successful runs. API errors and timeouts are not charged.",
  },
  {
    question: "Do Credits expire?",
    answer: "No. Purchased Credits never expire and can be used whenever you need them.",
  },
  {
    question: "Are my data and API keys safe?",
    answer:
      "Your connection details are used to carry out the tasks you request. Grant only the permissions needed, and never include API keys in task prompts.",
  },
  {
    question: "How do PayPal payments work?",
    answer:
      "Choose a pack and pay through PayPal. Credits are added once your payment is confirmed. Any applicable fees are shown before you confirm.",
  },
];

const integrationGroups = [
  {
    name: "Research & communities",
    description: "Search the web for current information and summarize useful Reddit discussions.",
    tools: ["SerpApi", "Reddit"],
    icon: Search,
    tone: "emerald",
  },
  {
    name: "Email & team communication",
    description: "Summarize inboxes and conversations, draft replies, and send team updates.",
    tools: ["Gmail", "Outlook", "Slack", "Discord"],
    icon: MessageCircle,
    tone: "violet",
  },
  {
    name: "Documents & planning",
    description: "Manage calendar events, create documents, update spreadsheets, and organize notes.",
    tools: ["Google Calendar", "Google Docs", "Google Sheets", "Notion"],
    icon: Workflow,
    tone: "sky",
  },
  {
    name: "Development & professional networking",
    description: "Track GitHub repositories, issues, and pull requests, or prepare LinkedIn updates.",
    tools: ["GitHub", "LinkedIn"],
    icon: Bot,
    tone: "amber",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
        <Sparkles className="size-3.5" />
        {eyebrow}
      </p>
      <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
      <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_68%_30%,rgba(16,185,129,0.12),transparent_38%),radial-gradient(ellipse_at_15%_80%,rgba(167,139,250,0.12),transparent_35%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.03fr_0.97fr]">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-2 text-sm font-medium text-emerald-900 shadow-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            AI agents + cloud browser
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.07] tracking-[-0.055em] text-slate-950 sm:text-6xl xl:text-[4.25rem]">
            Repetitive tasks, day after day?
            <span className="mt-2 block text-emerald-700">Let AI handle them for you.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Schedule recurring tasks, chat with an AI agent that can use tools, and let a cloud
            browser get the work done—even while you take a break.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-up"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-800"
            >
              Try it free <span className="rounded-md bg-white/15 px-2 py-0.5">50 Credits</span>
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#pricing"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              View credit packs <ArrowDown className="size-4" />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-emerald-600" /> No credit card required</span>
            <span className="inline-flex items-center gap-2"><Check className="size-4 text-emerald-600" /> Credits never expire</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-emerald-200/60 via-transparent to-violet-200/70 blur-2xl" />
          <div className="relative rounded-[1.75rem] border border-slate-200/80 bg-white p-4 shadow-[0_28px_90px_-35px_rgba(15,23,42,0.35)] sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Workflow className="size-5" /></div>
                <div><p className="text-sm font-semibold text-slate-900">Sample daily task workflow</p><p className="text-xs text-slate-500">Runs daily · 9:00 AM</p></div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"><span className="size-1.5 rounded-full bg-emerald-500" /> Running</span>
            </div>
            <div className="py-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800"><Clock3 className="size-[18px]" /></span>
                  <div><p className="text-sm font-semibold text-slate-900">Daily task · 9:00 AM</p>                  <p className="mt-1 text-xs leading-5 text-slate-500">Summarize the latest AI news and send me a report</p></div>
                  <span className="ml-auto rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-slate-500">40 credits</span>
                </div>
              </div>
              <div className="relative mx-auto flex h-12 w-10 items-center justify-center">
                <span className="h-full border-l border-dashed border-slate-300" />
                <ArrowDown className="absolute size-3.5 rounded-full bg-white text-emerald-600" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
                  <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><Bot className="size-[18px]" /></div>
                  <p className="text-sm font-semibold text-slate-900">AI agent</p><p className="mt-1 text-xs leading-5 text-slate-500">Analyze, use tools, and summarize</p>
                </div>
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
                  <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><Globe2 className="size-[18px]" /></div>
                  <p className="text-sm font-semibold text-slate-900">Cloud browser</p><p className="mt-1 text-xs leading-5 text-slate-500">Browse and interact with websites automatically</p>
                </div>
              </div>
              <div className="relative mx-auto flex h-12 w-10 items-center justify-center">
                <span className="h-full border-l border-dashed border-slate-300" />
                <ArrowDown className="absolute size-3.5 rounded-full bg-white text-emerald-600" />
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><Check className="size-5" /></span>
                <div><p className="text-sm font-semibold text-slate-900">Your report is ready</p><p className="mt-1 text-xs text-slate-500">Automatically sent to your inbox</p></div>
                <span className="ml-auto text-xs font-medium text-emerald-700">Complete</span>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950 px-4 py-3 text-white">
              <span className="text-xs text-slate-300">Automated result</span><span className="inline-flex items-center gap-1.5 text-xs font-medium"><Play className="size-3 fill-current" /> Completed</span>
            </div>
          </div>
          <div className="absolute -right-4 -top-5 hidden items-center gap-2 rounded-xl border border-white bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-lg sm:flex">
            <Zap className="size-4 text-amber-500" /> Runs automatically every day
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesAndCredits() {
  return (
    <section id="features" className="bg-white px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Clear, upfront credit costs"
          title="Focus on results, not hidden costs"
          description="Standard tasks use 5 Credits, tasks with browser_search use 25 Credits, and recurring daily tasks use 40 Credits. Credits are deducted only after the agent completes a task successfully."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {consumption.map(({ name, description, tiers, icon: Icon, tone }) => (
            <article key={name} className={`rounded-3xl border p-6 sm:p-8 ${tone === "mint" ? "border-emerald-100 bg-emerald-50/50" : "border-violet-100 bg-violet-50/50"}`}>
              <div className="flex items-center gap-3">
                <span className={`flex size-11 items-center justify-center rounded-2xl ${tone === "mint" ? "bg-emerald-100 text-emerald-800" : "bg-violet-100 text-violet-800"}`}><Icon className="size-5" /></span>
                <div><h3 className="font-semibold text-slate-950">{name}</h3><p className="mt-0.5 text-sm text-slate-500">{description}</p></div>
              </div>
              <div className="mt-6 space-y-3">
                {tiers.map((tier) => (
                  <div key={tier.label} className="flex items-center justify-between gap-4 rounded-xl border border-white/80 bg-white/80 px-4 py-3">
                    <span className="text-sm text-slate-600">{tier.label}</span><span className="text-sm font-semibold text-slate-950">{tier.cost}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6 grid gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:grid-cols-3 sm:gap-5 sm:p-6">
          <div className="flex gap-3"><span className="mt-0.5 text-emerald-700"><Check className="size-5" /></span><div><p className="text-sm font-semibold text-slate-900">Charged only on success</p><p className="mt-1 text-xs leading-5 text-slate-600">API errors and timeouts don't use Credits.</p></div></div>
          <div className="flex gap-3"><span className="mt-0.5 text-emerald-700"><Clock3 className="size-5" /></span><div><p className="text-sm font-semibold text-slate-900">Credits never expire</p><p className="mt-1 text-xs leading-5 text-slate-600">Use your purchased Credits on your schedule.</p></div></div>
          <div className="flex gap-3"><span className="mt-0.5 text-emerald-700"><LockKeyhole className="size-5" /></span><div><p className="text-sm font-semibold text-slate-900">Know the cost upfront</p><p className="mt-1 text-xs leading-5 text-slate-600">See the estimated cost for each task before it runs.</p></div></div>
        </div>
      </div>
    </section>
  );
}

function ConnectedTools() {
  return (
    <section id="integrations" className="bg-[#f7f9f6] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Connected tools"
          title="Automate work across the apps you use"
          description="Connect your AI agent to the services you rely on and let it handle routine research, communication, and organization."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {integrationGroups.map(({ name, description, tools, icon: Icon, tone }) => (
            <article
              key={name}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-start gap-4">
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${
                    tone === "emerald"
                      ? "bg-emerald-100 text-emerald-800"
                      : tone === "violet"
                        ? "bg-violet-100 text-violet-800"
                        : tone === "sky"
                          ? "bg-sky-100 text-sky-800"
                          : "bg-amber-100 text-amber-800"
                  }`}
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-slate-950">{name}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-sm leading-6 text-slate-500">
          You choose which tools to connect. Each agent can only use the apps and permissions you configure.
        </p>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section id="faq" className="bg-[#f7f9f6] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" description="Get the details you need to start automating with confidence." />
        <div className="mx-auto mt-10 max-w-3xl divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-white px-6 sm:px-8">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900 marker:content-none">
                {faq.question}<span className="text-xl font-normal text-emerald-700 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight text-slate-900">
          <span className="flex size-8 items-center justify-center text-white">
            <img src="/huna-svg.svg" alt="huna-ai" />
          </span>
          Huna AI
        </Link>
        <p className="text-xs leading-5 text-slate-500">
          &copy; {new Date().getFullYear()} Huna AI. PayPal transactions may incur fees under
          PayPal&apos;s policies. Credit purchases are subject to our Terms of Service.
        </p>
        <a
          href="#top"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          Back to top <ArrowUpRight className="size-4" />
        </a>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main id="top" className="min-h-screen bg-[#fbfcfa] text-slate-900">
      <LandingNavbar />
      <Hero />
      <ConnectedTools />
      <FeaturesAndCredits />
      <PricingCreditsSection />
      <FAQ />
      <Footer />
    </main>
  );
}
