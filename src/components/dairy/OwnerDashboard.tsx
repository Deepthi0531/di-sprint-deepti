import { useState, type Dispatch, type FormEvent, type ReactNode } from "react";
import { CalendarClock, Droplets, IndianRupee, PauseCircle, Plus, Users } from "lucide-react";

import { ExtraRequestsBox } from "@/components/dairy/ExtraRequestsBox";
import {
  DAYS_IN_MONTH,
  RATE_PER_LITRE,
  deliveredLitres,
  formatLitres,
  formatRupees,
  listExtraRequests,
  runningBill,
  summarise,
  type DairyAction,
  type DairyState,
} from "@/lib/dairy";

type Props = { state: DairyState; dispatch: Dispatch<DairyAction> };

export function OwnerDashboard({ state, dispatch }: Props) {
  const totals = summarise(state);
  const lastDay = state.today >= DAYS_IN_MONTH;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Owner Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Morning deliveries at Rs {RATE_PER_LITRE} per litre · Day {state.today} of{" "}
            {DAYS_IN_MONTH}
          </p>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: "advanceDay" })}
          disabled={lastDay}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold shadow-xs transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CalendarClock className="size-4" aria-hidden />
          {lastDay ? "Month complete" : `Advance to Day ${state.today + 1}`}
        </button>
      </div>

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={<Users className="size-5" aria-hidden />}
          label="Total Active Households"
          value={String(totals.activeToday)}
          hint={`of ${totals.totalHouseholds} on the books today`}
        />
        <Kpi
          icon={<Droplets className="size-5" aria-hidden />}
          label="Litres Delivered Today"
          value={formatLitres(totals.litresDeliveredToday)}
          hint={`${totals.stopsDoneToday} of ${totals.activeToday} stops · ${formatLitres(totals.litresPlannedToday)} planned`}
          tone="success"
        />
        <Kpi
          icon={<IndianRupee className="size-5" aria-hidden />}
          label="Running Monthly Revenue"
          value={formatRupees(totals.monthlyRevenue)}
          hint={`${formatLitres(totals.totalLitres)} delivered this month`}
          tone="success"
        />
        <Kpi
          icon={<PauseCircle className="size-5" aria-hidden />}
          label="Paused Days Saved"
          value={String(totals.pausedDays)}
          hint={`${formatRupees(totals.pausedSavings)} not billed`}
          tone="warning"
        />
      </section>

      <section className="rounded-xl border bg-card shadow-xs">
        <div className="border-b px-4 py-3">
          <h2 className="font-display text-lg font-bold">Billing</h2>
          <p className="text-xs text-muted-foreground">
            Running bill = total litres delivered × Rs {RATE_PER_LITRE}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b bg-secondary/60 text-left text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-semibold">Household</th>
                <th className="px-4 py-2.5 text-right font-semibold">Daily litres</th>
                <th className="px-4 py-2.5 text-right font-semibold">Delivered days</th>
                <th className="px-4 py-2.5 text-right font-semibold">Paused days</th>
                <th className="px-4 py-2.5 text-right font-semibold">Total litres</th>
                <th className="px-4 py-2.5 text-right font-semibold">Running bill</th>
              </tr>
            </thead>
            <tbody>
              {state.households.map((h) => (
                <tr key={h.id} className="border-b last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-left font-semibold">
                    {h.name}
                  </th>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatLitres(h.litresPerDay)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className="rounded-md bg-success-soft px-2 py-0.5 font-medium text-success">
                      {h.deliveredDays.length}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {h.pausedDays.length > 0 ? (
                      <span className="rounded-md bg-warning-soft px-2 py-0.5 font-medium text-warning-foreground">
                        {h.pausedDays.length}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatLitres(deliveredLitres(h))}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatRupees(runningBill(h))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 bg-secondary/60 font-bold">
                <th scope="row" className="px-4 py-3 text-left">
                  Total
                </th>
                <td className="px-4 py-3" />
                <td className="px-4 py-3 text-right tabular-nums">{totals.totalDeliveredDays}</td>
                <td className="px-4 py-3 text-right tabular-nums">{totals.pausedDays}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatLitres(totals.totalLitres)}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {formatRupees(totals.monthlyRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <ExtraRequestsBox
        requests={listExtraRequests(state)}
        today={state.today}
        showAmount
        description={`Extra litres are billed at Rs ${RATE_PER_LITRE} per litre once that day is delivered.`}
      />

      <AddHouseholdForm today={state.today} dispatch={dispatch} />
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  hint,
  tone = "neutral",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
  tone?: "neutral" | "success" | "warning";
}) {
  const iconTone = {
    neutral: "bg-secondary text-foreground",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning-foreground",
  }[tone];

  return (
    <div className="rounded-xl border bg-card p-4 shadow-xs">
      <div className={`mb-3 inline-flex size-9 items-center justify-center rounded-lg ${iconTone}`}>
        {icon}
      </div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function AddHouseholdForm({ today, dispatch }: { today: number; dispatch: Dispatch<DairyAction> }) {
  const [name, setName] = useState("");
  const [litres, setLitres] = useState("1");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const litresPerDay = Number(litres);
    if (!name.trim()) return setError("Enter the household name.");
    if (!(litresPerDay > 0) || litresPerDay > 20) {
      return setError("Daily litres must be between 0.25 and 20.");
    }
    dispatch({ type: "addHousehold", name: name.trim().slice(0, 40), litresPerDay });
    setName("");
    setLitres("1");
    setError("");
  }

  const field =
    "min-h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="font-display text-lg font-bold">Add a household</h2>
      <p className="text-xs text-muted-foreground">
        Deliveries start from Day {today} and appear on the staff route straight away.
      </p>
      <form
        onSubmit={submit}
        className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-end"
      >
        <label className="block text-sm font-medium">
          Household name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="e.g. Hegde"
            className={`${field} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium">
          Litres per day
          <input
            type="number"
            inputMode="decimal"
            min={0.25}
            max={20}
            step={0.25}
            value={litres}
            onChange={(e) => setLitres(e.target.value)}
            className={`${field} mt-1`}
          />
        </label>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="size-4" aria-hidden />
          Add household
        </button>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  );
}
