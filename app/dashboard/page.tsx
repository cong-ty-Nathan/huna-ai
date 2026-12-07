import { currentUser } from "@clerk/nextjs/server";
import { and, asc, count, desc, eq, gte, inArray } from "drizzle-orm";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CircleCheck,
  Clock3,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";

import { AgentConfig, AgentRun, db } from "@/db";
import RefreshBriefing from "@/components/custom/dashboard/refresh-briefing";

type IconType = typeof CircleCheck;

function StatCard({
  label,
  detail,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  detail: string;
  value: number;
  icon: IconType;
  color: "emerald" | "sky" | "violet" | "amber";
}) {
  const styles = {
    emerald: "border-emerald-200 bg-emerald-50/80 text-emerald-950 [&_.stat-icon]:bg-emerald-100 [&_.stat-icon]:text-emerald-700",
    sky: "border-sky-200 bg-sky-50/80 text-sky-950 [&_.stat-icon]:bg-sky-100 [&_.stat-icon]:text-sky-700",
    violet: "border-violet-200 bg-violet-50/80 text-violet-950 [&_.stat-icon]:bg-violet-100 [&_.stat-icon]:text-violet-700",
    amber: "border-amber-200 bg-amber-50/80 text-amber-950 [&_.stat-icon]:bg-amber-100 [&_.stat-icon]:text-amber-700",
  }[color];

  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${styles}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="stat-icon flex size-9 items-center justify-center rounded-xl">
          <Icon className="size-[18px]" />
        </span>
        <span className="text-3xl font-bold leading-none tabular-nums">{value}</span>
      </div>
      <div className="mt-4">
        <p className="font-semibold">{label}</p>
        <p className="mt-0.5 text-sm opacity-70">{detail}</p>
      </div>
    </div>
  );
}

function formatDate(date: Date | null, options?: Intl.DateTimeFormatOptions) {
  if (!date) return "Date unavailable";
  return new Intl.DateTimeFormat("en", options ?? {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getOutputSummary(output: unknown) {
  if (typeof output === "string") return output;
  if (output && typeof output === "object") {
    const record = output as Record<string, unknown>;
    for (const key of ["summary", "message", "result", "title", "finalOutput"]) {
      if (typeof record[key] === "string") return record[key];
    }
    return JSON.stringify(output);
  }
  return "Run completed successfully.";
}

export default async function DashboardPage() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5">
        <div className="max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Sign in to view your dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your agents and run activity will appear here after you sign in.
          </p>
          <Link
            href="/sign-in"
            className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const now = new Date();
  const userRuns = eq(AgentRun.userEmail, email);
  const [
    completedCount,
    runningCount,
    scheduledCount,
    failedCount,
    recentRuns,
    attentionRuns,
    activeRuns,
    upcomingRuns,
  ] = await Promise.all([
    db.select({ value: count() }).from(AgentRun).where(and(userRuns, eq(AgentRun.status, "completed"))),
    db.select({ value: count() }).from(AgentRun).where(and(userRuns, eq(AgentRun.status, "running"))),
    db.select({ value: count() }).from(AgentRun).where(and(
      userRuns,
      eq(AgentRun.status, "scheduled"),
      gte(AgentRun.scheduledFor, now),
    )),
    db.select({ value: count() }).from(AgentRun).where(and(userRuns, eq(AgentRun.status, "failed"))),
    db.select({
      id: AgentRun.id,
      status: AgentRun.status,
      output: AgentRun.output,
      error: AgentRun.error,
      completedAt: AgentRun.completedAt,
      scheduledFor: AgentRun.scheduledFor,
      agentName: AgentConfig.name,
    })
      .from(AgentRun)
      .innerJoin(AgentConfig, eq(AgentRun.agentId, AgentConfig.agentId))
      .where(and(userRuns, inArray(AgentRun.status, ["completed", "failed"])))
      .orderBy(desc(AgentRun.completedAt))
      .limit(4),
    db.select({
      id: AgentRun.id,
      error: AgentRun.error,
      agentName: AgentConfig.name,
    })
      .from(AgentRun)
      .innerJoin(AgentConfig, eq(AgentRun.agentId, AgentConfig.agentId))
      .where(and(userRuns, eq(AgentRun.status, "failed")))
      .orderBy(desc(AgentRun.completedAt))
      .limit(3),
    db.select({
      id: AgentRun.id,
      status: AgentRun.status,
      startedAt: AgentRun.startedAt,
      agentName: AgentConfig.name,
    })
      .from(AgentRun)
      .innerJoin(AgentConfig, eq(AgentRun.agentId, AgentConfig.agentId))
      .where(and(userRuns, eq(AgentRun.status, "running")))
      .orderBy(desc(AgentRun.startedAt))
      .limit(3),
    db.select({
      id: AgentRun.id,
      scheduledFor: AgentRun.scheduledFor,
      agentName: AgentConfig.name,
    })
      .from(AgentRun)
      .innerJoin(AgentConfig, eq(AgentRun.agentId, AgentConfig.agentId))
      .where(and(
        userRuns,
        eq(AgentRun.status, "scheduled"),
        gte(AgentRun.scheduledFor, now),
      ))
      .orderBy(asc(AgentRun.scheduledFor))
      .limit(4),
  ]);

  const completed = completedCount[0]?.value ?? 0;
  const running = runningCount[0]?.value ?? 0;
  const scheduled = scheduledCount[0]?.value ?? 0;
  const failed = failedCount[0]?.value ?? 0;
  const firstName = user.firstName || user.fullName?.split(" ")[0] || "there";
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = formatDate(now, { weekday: "long", month: "long", day: "numeric" });

  return (
    <main className="min-h-screen bg-slate-50/70 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl space-y-7">
        <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-5 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <Clock3 className="size-4 text-sky-600" />
                {dateLabel}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {greeting}, {firstName}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Here&apos;s the latest pulse from your agents, runs, schedules, and anything that needs a closer look.
              </p>
            </div>
            <RefreshBriefing />
          </div>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Completed" detail="finished runs" value={completed} icon={CircleCheck} color="emerald" />
            <StatCard label="Running" detail="active runs" value={running} icon={Zap} color="sky" />
            <StatCard label="Scheduled" detail="coming up" value={scheduled} icon={CalendarClock} color="violet" />
            <StatCard label="Attention" detail="failed runs to review" value={failed} icon={AlertTriangle} color="amber" />
          </div>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-sky-500 via-violet-500 to-amber-400" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-slate-950">Your AI briefing</h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  Updated just now
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {completed > 0
                  ? `Your agents have completed ${completed} ${completed === 1 ? "run" : "runs"}.`
                  : "Your agent activity will appear here as soon as runs are completed."}{" "}
                {running > 0
                  ? `${running} ${running === 1 ? "run is" : "runs are"} in progress.`
                  : "No runs are active right now."}{" "}
                {failed > 0
                  ? `${failed} failed ${failed === 1 ? "run needs" : "runs need"} your attention.`
                  : "Everything looks clear."}{" "}
                {scheduled > 0 && `${scheduled} ${scheduled === 1 ? "run is" : "runs are"} scheduled next.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800">
                  <Check className="size-3.5" /> {completed} completed
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-800">
                  <Zap className="size-3.5" /> {running} running
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                  <AlertTriangle className="size-3.5" /> {failed} need attention
                </span>
              </div>
            </div>
            <Link
              href="#latest-results"
              className="inline-flex shrink-0 items-center self-start rounded-lg px-3 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50 hover:text-indigo-900"
            >
              View latest runs <ArrowRight className="ml-1 size-4" />
            </Link>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-labelledby="attention-heading">
            <h2 id="attention-heading" className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900">
              Needs your attention
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{failed}</span>
            </h2>
            <div className={`rounded-2xl border p-4 ${failed ? "border-amber-200 bg-amber-50/70" : "border-emerald-200 bg-emerald-50/70"}`}>
              {attentionRuns.length > 0 ? (
                <ul className="space-y-3">
                  {attentionRuns.map((run) => (
                    <li key={run.id} className="flex gap-3 text-sm text-amber-950">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
                      <span>
                        <span className="font-medium">{run.agentName || "Agent"} run failed.</span>
                        {run.error && <span className="mt-0.5 block text-amber-900/80">{run.error}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-sm text-emerald-900">
                  <CircleCheck className="size-4 shrink-0" />
                  No runs need attention right now.
                </p>
              )}
            </div>
          </section>

          <section aria-labelledby="running-heading">
            <h2 id="running-heading" className="mb-3 text-lg font-semibold text-slate-900">Running now</h2>
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4">
              {activeRuns.length > 0 ? (
                <ul className="space-y-3">
                  {activeRuns.map((run) => (
                    <li key={run.id} className="flex items-center justify-between gap-3 text-sm text-sky-950">
                      <span className="flex items-center gap-2 font-medium">
                        <Zap className="size-4 shrink-0 text-sky-700" />
                        {run.agentName || "Agent"}
                      </span>
                      <span className="text-xs text-sky-800">
                        Started {formatDate(run.startedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex items-center gap-2 text-sm text-sky-900">
                  <Zap className="size-4 shrink-0" />
                  No agents are running right now.
                </p>
              )}
            </div>
          </section>

          <section id="latest-results" aria-labelledby="results-heading">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="results-heading" className="text-lg font-semibold text-slate-900">Latest results</h2>
              {recentRuns.length > 0 && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                  {recentRuns.filter((run) => run.status === "completed").length} completed
                </span>
              )}
            </div>
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              {recentRuns.length > 0 ? (
                <ul className="divide-y">
                  {recentRuns.map((run) => (
                    <li key={run.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                      {run.status === "completed"
                        ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                        : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">{run.agentName || "Agent"}</p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">
                          {run.status === "failed" ? run.error || "This run failed." : getOutputSummary(run.output)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{formatDate(run.completedAt ?? run.scheduledFor)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-5 text-center">
                  <p className="text-sm font-medium text-slate-700">No results yet</p>
                  <p className="mt-1 text-sm text-slate-500">Your completed agent runs will show up here.</p>
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="up-next-heading">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="up-next-heading" className="text-lg font-semibold text-slate-900">Up next</h2>
              {scheduled > 0 && (
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800">{scheduled} scheduled</span>
              )}
            </div>
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              {upcomingRuns.length > 0 ? (
                <ul className="divide-y">
                  {upcomingRuns.map((run) => (
                    <li key={run.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                          <CalendarClock className="size-4" />
                        </span>
                        <span className="truncate text-sm font-medium text-slate-900">{run.agentName || "Agent"}</span>
                      </span>
                      <span className="shrink-0 text-right text-xs text-slate-500">
                        {formatDate(run.scheduledFor)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="py-5 text-center">
                  <p className="text-sm font-medium text-slate-700">Nothing scheduled yet</p>
                  <p className="mt-1 text-sm text-slate-500">Create an agent with a schedule to see it here.</p>
                  <Link
                    href="/dashboard/agents"
                    className="mt-4 inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-3 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    Explore your agents
                  </Link>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
