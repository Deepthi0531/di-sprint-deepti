import { createFileRoute } from "@tanstack/react-router";
import { useReducer, useState } from "react";
import { z } from "zod";

import { HouseholdPortal } from "@/components/dairy/HouseholdPortal";
import { OwnerDashboard } from "@/components/dairy/OwnerDashboard";
import { StaffView } from "@/components/dairy/StaffView";
import { TopNav, VIEWS, type ViewId } from "@/components/dairy/TopNav";
import { createInitialState, dairyReducer } from "@/lib/dairy";

const TITLE = "Gokula Fresh Dairy — Daily Milk Delivery Tracker";
const DESCRIPTION =
  "Track morning milk deliveries, pauses and running bills for Gokula Fresh Dairy households in Vijayanagar, Mysuru.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  validateSearch: z.object({ view: z.string().optional() }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const view: ViewId = VIEWS.find((v) => v.id === search.view)?.id ?? "owner";

  // One shared state for all three roles, so a change in one view shows in the others.
  const [state, dispatch] = useReducer(dairyReducer, undefined, createInitialState);
  const [selectedHouseholdId, setSelectedHouseholdId] = useState("sharma");

  return (
    <div className="min-h-screen bg-background">
      <TopNav view={view} today={state.today} />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {view === "owner" ? <OwnerDashboard state={state} dispatch={dispatch} /> : null}
        {view === "staff" ? <StaffView state={state} dispatch={dispatch} /> : null}
        {view === "household" ? (
          <HouseholdPortal
            households={state.households}
            today={state.today}
            selectedId={selectedHouseholdId}
            onSelect={setSelectedHouseholdId}
            dispatch={dispatch}
          />
        ) : null}
      </main>
    </div>
  );
}
