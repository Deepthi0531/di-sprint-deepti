import { describe, expect, it } from "vitest";

import {
  createInitialState,
  dairyReducer,
  projectedBill,
  runningBill,
  type DairyState,
  type Household,
} from "@/lib/dairy";

function find(state: DairyState, id: string): Household {
  const h = state.households.find((x) => x.id === id);
  if (!h) throw new Error(`missing household ${id}`);
  return h;
}

describe("dairy billing rules", () => {
  it("bills delivered litres at Rs 56 and skips paused days", () => {
    // Khan: 1 L/day, paused Day 5-9, so by Day 10 only 5 days were delivered.
    const state = createInitialState();
    expect(runningBill(find(state, "khan"))).toBe(5 * 1 * 56);
  });

  it("marking today delivered adds one day's litres to the running bill", () => {
    const state = createInitialState();
    const before = runningBill(find(state, "gowda"));
    const next = dairyReducer(state, { type: "toggleDelivered", householdId: "gowda" });
    expect(runningBill(find(next, "gowda")) - before).toBe(1.5 * 56);
  });

  it("does not allow delivery to a household paused for the day", () => {
    let state = createInitialState();
    while (state.today < 20) state = dairyReducer(state, { type: "advanceDay" });
    const next = dairyReducer(state, { type: "toggleDelivered", householdId: "reddy" });
    expect(find(next, "reddy").deliveredDays).not.toContain(20);
  });

  it("pausing upcoming days lowers the projected bill, resuming restores it", () => {
    const state = createInitialState();
    // Bhat: 1 L/day, no pauses, so a full 30-day month.
    expect(projectedBill(find(state, "bhat"), state.today)).toBe(30 * 56);
    const paused = dairyReducer(state, {
      type: "setPause",
      householdId: "bhat",
      startDay: 15,
      endDay: 17,
      paused: true,
    });
    expect(projectedBill(find(paused, "bhat"), paused.today)).toBe(27 * 56);
    const resumed = dairyReducer(paused, {
      type: "setPause",
      householdId: "bhat",
      startDay: 15,
      endDay: 17,
      paused: false,
    });
    expect(projectedBill(find(resumed, "bhat"), resumed.today)).toBe(30 * 56);
  });

  it("ignores pause changes for days that already passed", () => {
    const state = createInitialState();
    const next = dairyReducer(state, { type: "togglePauseDay", householdId: "bhat", day: 3 });
    expect(find(next, "bhat").pausedDays).toEqual([]);
    expect(runningBill(find(next, "bhat"))).toBe(runningBill(find(state, "bhat")));
  });
});
