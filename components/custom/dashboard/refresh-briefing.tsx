"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function RefreshBriefing() {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isRefreshing}
      onClick={() => startTransition(() => router.refresh())}
      className="shrink-0 bg-white/80"
    >
      <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
      {isRefreshing ? "Refreshing..." : "Refresh briefing"}
    </Button>
  );
}
