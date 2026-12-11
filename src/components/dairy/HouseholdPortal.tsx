import { useState, type Dispatch } from "react";

import {
  ALL_DAYS,
  DAYS_IN_MONTH,
  RATE_PER_LITRE,
  canChangePause,
  dayRange,
  dayStatus,
  formatLitres,
  formatRupees,
  pausedSavings,
  projectedBill,
  remainingDeliveryDays,
  runningBill,
  type DairyAction,
  type DayStatus,
  type Household,
} from "@/lib/dairy";

type Props = {
  households: Household[];
  today: number;
  selectedId: string;
  onSelect: (id: string) => void;
  dispatch: Dispatch<DairyAction>;
};

const field =
  "min-h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

export function HouseholdPortal({ households, today, selectedId, onSelect, dispatch }: Props) {
  const household = households.find((h) => h.id === selectedId) ?? households[0];
  if (!household) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Household Portal</h1>
          <p className="text-sm text-muted-foreground">
            Your milk, your bill and your pauses · Day {today} of {DAYS_IN_MONTH}
          </p>
        </div>
        <label className="block text-sm font-medium sm:w-56">
          Household
          <select
            value={household.id}
            onChange={(e) => onSelect(e.target.value)}
            className={`${field} mt-1`}
          >
            {households.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <BillSummary household={household} today={today} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <MonthCalendar household={household} today={today} dispatch={dispatch} />
        <PauseForm key={household.id} household={household} today={today} dispatch={dispatch} />
      </div>
    </div>
  );
}

function BillSummary({ household, today }: { household: Household; today: number }) {
  const days = household.deliveredDays.length;
  const remaining = remainingDeliveryDays(household, today);

  return (
    <section className="grid gap-3 md:grid-cols-3">
      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <p className="text-xs font-medium text-muted-foreground">Daily subscription</p>
        <p className="font-display text-3xl font-bold tabular-nums">
          {formatLitres(household.litresPerDay)}
          <span className="text-base font-medium text-muted-foreground"> / day</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatRupees(household.litresPerDay * RATE_PER_LITRE)} per delivery · Rs{" "}
          {RATE_PER_LITRE} per litre
        </p>
      </div>

      <div className="rounded-xl border border-success/30 bg-card p-4 shadow-xs">
        <p className="text-xs font-medium text-muted-foreground">Running bill</p>
        <p className="font-display text-3xl font-bold text-success tabular-nums">
          {formatRupees(runningBill(household))}
        </p>
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {days} days delivered × {formatLitres(household.litresPerDay)} × Rs {RATE_PER_LITRE}
        </p>
      </div>

      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <p className="text-xs font-medium text-muted-foreground">Projected month-end bill</p>
        <p className="font-display text-3xl font-bold tabular-nums">
          {formatRupees(projectedBill(household, today))}
        </p>
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {remaining} more deliveries planned · {household.pausedDays.length} paused days save{" "}
          {formatRupees(pausedSavings(household))}
        </p>
      </div>
    </section>
  );
}

const STATUS_LABEL: Record<DayStatus, string> = {
  delivered: "Delivered",
  paused: "Paused",
  upcoming: "Upcoming",
  pending: "Due today",
  missed: "Not delivered",
  inactive: "Not subscribed yet",
};

const STATUS_STYLE: Record<DayStatus, string> = {
  delivered: "bg-success text-success-foreground",
  paused: "bg-warning text-warning-foreground",
  upcoming: "bg-upcoming text-upcoming-foreground",
  pending: "bg-upcoming text-upcoming-foreground",
  missed: "border border-dashed border-muted-foreground/50 text-muted-foreground line-through",
  inactive: "text-muted-foreground/50",
};

function MonthCalendar({
  household,
  today,
  dispatch,
}: {
  household: Household;
  today: number;
  dispatch: Dispatch<DairyAction>;
}) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="font-display text-lg font-bold">This month</h2>
      <p className="text-xs text-muted-foreground">
        Tap any upcoming day to pause or resume it.
      </p>

      <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
        {ALL_DAYS.map((day) => {
          const status = dayStatus(household, day, today);
          const editable = canChangePause(household, day, today);
          const base = `flex aspect-square items-center justify-center rounded-lg text-sm font-bold tabular-nums ${STATUS_STYLE[status]} ${
            day === today ? "ring-3 ring-primary ring-offset-2 ring-offset-card" : ""
          }`;
          const label = `Day ${day}: ${STATUS_LABEL[status]}`;

          return editable ? (
            <button
              key={day}
              type="button"
              aria-label={`${label}. Tap to ${status === "paused" ? "resume" : "pause"}`}
              onClick={() =>
                dispatch({ type: "togglePauseDay", householdId: household.id, day })
              }
              className={`${base} cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-primary`}
            >
              {day}
            </button>
          ) : (
            <div key={day} role="img" aria-label={label} className={base}>
              {day}
            </div>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
        <Legend className="bg-success" label="Delivered" />
        <Legend className="bg-warning" label="Paused" />
        <Legend className="bg-upcoming" label="Upcoming" />
        <Legend className="border border-dashed border-muted-foreground/50" label="Not delivered" />
        <Legend className="ring-2 ring-primary" label="Today" />
      </ul>
    </section>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={`size-3.5 rounded-sm ${className}`} aria-hidden />
      {label}
    </li>
  );
}

function PauseForm({
  household,
  today,
  dispatch,
}: {
  household: Household;
  today: number;
  dispatch: Dispatch<DairyAction>;
}) {
  const firstOpenDay = Math.min(today + 1, DAYS_IN_MONTH);
  const [start, setStart] = useState(firstOpenDay);
  const [end, setEnd] = useState(firstOpenDay);
  const [message, setMessage] = useState("");

  // Keep the pickers on days that can still change after the day advances.
  const startDay = Math.max(start, today);
  const endDay = Math.max(end, startDay);
  const options = dayRange(today, DAYS_IN_MONTH);
  const span = startDay === endDay ? `Day ${startDay}` : `Day ${startDay} to Day ${endDay}`;

  function apply(paused: boolean) {
    const changeable = dayRange(startDay, endDay).filter((d) =>
      canChangePause(household, d, today),
    );
    if (changeable.length === 0) {
      setMessage(`Nothing to change: ${span} is already delivered.`);
      return;
    }
    dispatch({ type: "setPause", householdId: household.id, startDay, endDay, paused });
    setMessage(
      paused
        ? `Deliveries paused for ${span}. Your bill has been updated.`
        : `Deliveries resumed for ${span}. Your bill has been updated.`,
    );
  }

  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="font-display text-lg font-bold">Pause / Resume Deliveries</h2>
      <p className="text-xs text-muted-foreground">
        Going out of town? Pick the days and we will skip your doorstep.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Start Day
          <select
            value={startDay}
            onChange={(e) => setStart(Number(e.target.value))}
            className={`${field} mt-1`}
          >
            {options.map((d) => (
              <option key={d} value={d}>
                Day {d}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          End Day
          <select
            value={endDay}
            onChange={(e) => setEnd(Number(e.target.value))}
            className={`${field} mt-1`}
          >
            {options
              .filter((d) => d >= startDay)
              .map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
          </select>
        </label>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => apply(true)}
          className="min-h-12 rounded-lg bg-warning px-4 text-sm font-bold text-warning-foreground transition-opacity hover:opacity-90"
        >
          Pause deliveries
        </button>
        <button
          type="button"
          onClick={() => apply(false)}
          className="min-h-12 rounded-lg bg-success px-4 text-sm font-bold text-success-foreground transition-opacity hover:opacity-90"
        >
          Resume deliveries
        </button>
      </div>

      <p role="status" className="mt-3 min-h-5 text-sm font-medium text-foreground">
        {message}
      </p>
    </section>
  );
}
