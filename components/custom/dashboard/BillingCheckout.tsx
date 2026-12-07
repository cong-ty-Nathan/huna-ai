"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { CircleDollarSign, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useContext, useState } from "react";

import { UserDetailContext } from "@/context/UserDetailContext";
import { creditPacks, type CreditPackId } from "@/components/custom/landing/credit-packs";

type Props = {
  usageCredits: number;
  selectedPackId?: string;
  paypalEnvironment: "sandbox" | "live";
};

type CheckoutStatus = {
  loading: boolean;
  message?: string;
  success?: boolean;
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "PayPal request failed");
  }
  return data as T;
}

export default function BillingCheckout({
  usageCredits,
  selectedPackId,
  paypalEnvironment,
}: Props) {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const router = useRouter();
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const [statuses, setStatuses] = useState<Record<string, CheckoutStatus>>({});
  const [activeEnvironment, setActiveEnvironment] = useState(paypalEnvironment);

  function updateStatus(packId: CreditPackId, status: CheckoutStatus) {
    setStatuses((current) => ({ ...current, [packId]: status }));
  }

  const content = (
    <div className="mt-7 space-y-3">
      {creditPacks.map((pack) => {
        const status = statuses[pack.id];
        const isSelected = selectedPackId === pack.id;
        return (
          <article
            key={pack.id}
            className={`rounded-xl border p-4 sm:flex sm:items-center sm:gap-5 ${isSelected ? "border-emerald-500 bg-emerald-950/20" : "border-zinc-800 bg-[#0d0d0e]"
              }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-200">
                <CircleDollarSign className="size-5" />
              </span>
              <div>
                <p className="font-semibold text-zinc-100">
                  {pack.credits.toLocaleString("en-US")} <span className="font-normal text-zinc-300">Credits</span>
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">{pack.name}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 sm:mt-0 sm:w-[290px] sm:justify-end">
              <span className="shrink-0 text-sm font-semibold text-zinc-200">${pack.price} USD</span>
              {clientId ? (
                <div className="w-36 shrink-0">
                  <PayPalButtons
                    style={{ layout: "horizontal", color: "gold", shape: "rect", height: 38, tagline: false }}
                    disabled={status?.loading}
                    forceReRender={[pack.id, pack.price]}
                    createOrder={async () => {
                      updateStatus(pack.id, { loading: true });
                      try {
                        const result = await postJson<{
                          orderId: string;
                          environment: "sandbox" | "live";
                        }>("/api/paypal/create-order", {
                          packId: pack.id,
                        });
                        setActiveEnvironment(result.environment);
                        return result.orderId;
                      } catch (error) {
                        updateStatus(pack.id, {
                          loading: false,
                          message: error instanceof Error ? error.message : "Could not create PayPal order",
                        });
                        throw error;
                      }
                    }}
                    onApprove={async (data) => {
                      try {
                        const result = await postJson<{ usageCredits: number }>("/api/paypal/capture-order", {
                          orderId: data.orderID,
                        });
                        setUserDetail({
                          ...userDetail,
                          usageCredits: result.usageCredits,
                        });
                        updateStatus(pack.id, {
                          loading: false,
                          success: true,
                          message: `${pack.credits.toLocaleString("en-US")} Credits added successfully.`,
                        });
                        router.refresh();
                      } catch (error) {
                        updateStatus(pack.id, {
                          loading: false,
                          message: error instanceof Error ? error.message : "PayPal payment could not be completed",
                        });
                        throw error;
                      }
                    }}
                    onCancel={() => updateStatus(pack.id, { loading: false, message: "Payment cancelled." })}
                    onError={(error) => {
                      console.error("PayPal checkout error", error);
                      updateStatus(pack.id, {
                        loading: false,
                        message: "PayPal checkout failed. Please try again.",
                      });
                    }}
                  />
                </div>
              ) : (
                <span className="w-36 text-right text-xs text-amber-300">PayPal is not configured</span>
              )}
            </div>
            {(status?.loading || status?.message) && (
              <div className="mt-3 text-xs" aria-live="polite">
                {status.loading && <span className="inline-flex items-center gap-2 text-zinc-400"><LoaderCircle className="size-3 animate-spin" /> Processing payment...</span>}
                {status.message && <p className={status.success ? "text-emerald-400" : "text-rose-300"} role={status.success ? undefined : "alert"}>{status.message}</p>}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Credits</h1>
      <p className={`mt-3 rounded-lg border px-3 py-2 text-sm ${activeEnvironment === "sandbox"
          ? "border-amber-700/60 bg-amber-950/40 text-amber-200"
          : "border-emerald-700/60 bg-emerald-950/40 text-emerald-200"
        }`}>
        {activeEnvironment === "sandbox"
          ? "PayPal Sandbox is active — use a sandbox buyer account. No real money will be charged."
          : "PayPal Live mode is active — real payments will be charged."}
      </p>
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl border border-zinc-800 bg-[#0d0d0e] p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-zinc-100">Total Credits Left</h2>
          <p className="mt-1 text-xs text-zinc-400">Credits are charged only after a task succeeds.</p>
        </div>
        <p className="text-2xl font-semibold text-zinc-100">
          {(userDetail?.usageCredits ?? usageCredits).toLocaleString("en-US")} Credits
        </p>
      </div>
      <p className="mt-4 px-2 text-xs leading-5 text-zinc-500">
        Tasks stop when your balance reaches zero. Credits do not expire. Standard tasks cost 5 Credits,
        browser_search tasks 25 Credits, and daily recurring tasks 40 Credits.
      </p>
      <h2 className="mt-8 text-xl font-semibold text-white">Buy More Credits</h2>
      {clientId ? (
        <PayPalScriptProvider options={{ clientId, currency: "USD", intent: "capture" }}>
          {content}
        </PayPalScriptProvider>
      ) : content}
    </section>
  );
}
