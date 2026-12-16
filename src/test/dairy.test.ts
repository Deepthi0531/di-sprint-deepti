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

  it("adds requested extra litres to the month-end bill, and to the running bill once delivered", () => {
    const state = createInitialState();
    // Gowda: 1.5 L/day, asks for 0.5 L extra today (Day 11).
    const asked = dairyReducer(state, {
      type: "setExtra",
      householdId: "gowda",
      day: state.today,
      litres: 0.5,
    });
    expect(
      projectedBill(find(asked, "gowda"), asked.today) -
        projectedBill(find(state, "gowda"), state.today),
    ).toBe(0.5 * 56);
    expect(runningBill(find(asked, "gowda"))).toBe(runningBill(find(state, "gowda")));

    const delivered = dairyReducer(asked, { type: "toggleDelivered", householdId: "gowda" });
    expect(runningBill(find(delivered, "gowda")) - runningBill(find(state, "gowda"))).toBe(
      (1.5 + 0.5) * 56,
    );
  });

  it("pausing a day cancels the extra milk asked for on it", () => {
    const state = createInitialState();
    const asked = dairyReducer(state, { type: "setExtra", householdId: "bhat", day: 15, litres: 2 });
    expect(projectedBill(find(asked, "bhat"), asked.today)).toBe((30 + 2) * 56);
    const paused = dairyReducer(asked, { type: "togglePauseDay", householdId: "bhat", day: 15 });
    expect(find(paused, "bhat").extras).toEqual([]);
    expect(projectedBill(find(paused, "bhat"), paused.today)).toBe(29 * 56);
  });

  it("does not take extra requests for paused or already delivered days", () => {
    const state = createInitialState();
    const onPaused = dairyReducer(state, { type: "setExtra", householdId: "reddy", day: 20, litres: 1 });
    expect(find(onPaused, "reddy").extras).toEqual([]);
    const onDelivered = dairyReducer(state, { type: "setExtra", householdId: "sharma", day: 11, litres: 1 });
    expect(find(onDelivered, "sharma").extras).toEqual([]);
  });

  it("ignores pause changes for days that already passed", () => {
    const state = createInitialState();
    const next = dairyReducer(state, { type: "togglePauseDay", householdId: "bhat", day: 3 });
    expect(find(next, "bhat").pausedDays).toEqual([]);
    expect(runningBill(find(next, "bhat"))).toBe(runningBill(find(state, "bhat")));
  });
});
