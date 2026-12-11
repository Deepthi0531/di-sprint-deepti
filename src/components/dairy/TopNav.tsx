import { Link } from "@tanstack/react-router";
import { ClipboardList, Home, Truck } from "lucide-react";

import { DAYS_IN_MONTH } from "@/lib/dairy";

export const VIEWS = [
  { id: "owner", label: "Owner", icon: ClipboardList },
  { id: "staff", label: "Delivery Staff", icon: Truck },
  { id: "household", label: "Household", icon: Home },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];

export function TopNav({ view, today }: { view: ViewId; today: number }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <img src="/favicon.svg" alt="" width={40} height={40} className="size-10 shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-display text-lg leading-tight font-bold">
              Gokula Fresh Dairy
            </p>
            <p className="truncate text-xs text-muted-foreground">Vijayanagar, Mysuru</p>
          </div>
          <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground md:hidden">
            Day {today}/{DAYS_IN_MONTH}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground md:inline">
            Day {today} of {DAYS_IN_MONTH}
          </span>
          <nav
            aria-label="Switch role"
            className="grid w-full grid-cols-3 gap-1 rounded-xl bg-secondary p-1 md:w-auto"
          >
            {VIEWS.map(({ id, label, icon: Icon }) => {
              const active = id === view;
              return (
                <Link
                  key={id}
                  to="/"
                  search={{ view: id }}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-1.5 text-center text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="hidden size-4 shrink-0 sm:block" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
