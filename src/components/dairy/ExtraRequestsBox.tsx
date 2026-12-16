import { formatLitres, formatRupees, type DayStatus, type ExtraRequestRow } from "@/lib/dairy";

type Props = {
  requests: ExtraRequestRow[];
  today: number;
  description: string;
  /** Show the rupee amount each request adds to the bill. */
  showAmount?: boolean;
};

const STATUS: Record<DayStatus, { label: string; className: string }> = {
  delivered: { label: "Delivered", className: "bg-success-soft text-success" },
  pending: { label: "Due today", className: "bg-primary text-primary-foreground" },
  upcoming: { label: "Upcoming", className: "bg-upcoming text-upcoming-foreground" },
  missed: { label: "Not delivered", className: "bg-secondary text-muted-foreground" },
  paused: { label: "Paused", className: "bg-warning-soft text-warning-foreground" },
  inactive: { label: "Not subscribed yet", className: "bg-secondary text-muted-foreground" },
};

/** Who asked for how much extra milk on which day. Shared by the owner and staff views. */
export function ExtraRequestsBox({ requests, today, description, showAmount = false }: Props) {
  return (
    <section className="rounded-xl border bg-card p-4 shadow-xs">
      <h2 className="font-display text-lg font-bold">Extra Milk Requests</h2>
      <p className="text-xs text-muted-foreground">{description}</p>

      {requests.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No extra milk requested.</p>
      ) : (
        <ul className="mt-3 divide-y">
          {requests.map((r) => {
            const status = STATUS[r.status];
            return (
              <li
                key={`${r.householdId}-${r.day}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {r.householdName} asked for {formatLitres(r.litres)} extra
                  </p>
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span className="tabular-nums">
                      Day {r.day}
                      {r.day === today ? " (today)" : ""}
                    </span>
                    <span className={`rounded-md px-1.5 py-0.5 font-medium ${status.className}`}>
                      {status.label}
                    </span>
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="font-display text-lg leading-tight font-bold">
                    +{formatLitres(r.litres)}
                  </p>
                  {showAmount ? (
                    <p className="text-xs text-muted-foreground">+{formatRupees(r.amount)}</p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
