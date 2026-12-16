import type { Dispatch } from "react";
import { Check, Truck } from "lucide-react";

import { ExtraRequestsBox } from "@/components/dairy/ExtraRequestsBox";
import {
  extraLitresOn,
  formatLitres,
  isDeliveredOn,
  isPausedOn,
  listExtraRequests,
  litresOn,
  summarise,
  type DairyAction,
  type DairyState,
} from "@/lib/dairy";

type Props = { state: DairyState; dispatch: Dispatch<DairyAction> };

export function StaffView({ state, dispatch }: Props) {
  const { today, households } = state;
  const totals = summarise(state);
  const extraRequests = listExtraRequests(state).filter((r) => r.day >= today);
  const progress =
    totals.activeToday === 0 ? 0 : Math.round((totals.stopsDoneToday / totals.activeToday) * 100);

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="font-display text-2xl font-bold">Morning Route</h1>
        <p className="text-sm text-muted-foreground">Day {today} · tap a stop once the milk is dropped</p>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-xl font-bold tabular-nums">
            {totals.stopsDoneToday} of {totals.activeToday} delivered
          </p>
          <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
            {formatLitres(totals.litresDeliveredToday)} / {formatLitres(totals.litresPlannedToday)}
          </p>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <ol className="space-y-3">
        {households.map((h, index) => {
          const paused = isPausedOn(h, today);
          const delivered = isDeliveredOn(h, today);
          const extra = paused ? 0 : extraLitresOn(h, today);

          return (
            <li
              key={h.id}
              className={`rounded-xl border p-4 shadow-xs ${
                paused ? "border-warning bg-warning-soft" : "bg-card"
              }`}
            >
              <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-bold tabular-nums">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg leading-tight font-bold">{h.name}</p>
                  <p className="text-xs text-muted-foreground">Household</p>
                </div>
                <p className="font-display text-2xl font-bold tabular-nums">
                  {formatLitres(paused ? h.litresPerDay : litresOn(h, today))}
                </p>
              </div>

              {extra > 0 ? (
                <p className="mt-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-semibold">
                  Extra today: +{formatLitres(extra)} · drop {formatLitres(litresOn(h, today))} in
                  total
                </p>
              ) : null}

              {paused ? (
                <p className="mt-3 rounded-lg bg-warning px-3 py-2 text-center text-sm font-extrabold tracking-wide text-warning-foreground">
                  PAUSED — DO NOT DELIVER
                </p>
              ) : null}

              <button
                type="button"
                disabled={paused}
                aria-pressed={delivered}
                onClick={() => dispatch({ type: "toggleDelivered", householdId: h.id })}
                className={`mt-3 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl text-base font-bold transition-colors disabled:cursor-not-allowed ${
                  paused
                    ? "bg-card/70 text-muted-foreground"
                    : delivered
                      ? "bg-success text-success-foreground"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                }`}
              >
                {paused ? (
                  "Delivery disabled today"
                ) : delivered ? (
                  <>
                    <Check className="size-5" aria-hidden />
                    Delivered · tap to undo
                  </>
                ) : (
                  <>
                    <Truck className="size-5" aria-hidden />
                    Mark Delivered
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <ExtraRequestsBox
        requests={extraRequests}
        today={today}
        description="Households that asked for more milk today or on a coming day."
      />
    </div>
  );
}
