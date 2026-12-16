// Pure billing and scheduling rules for the dairy. No React in here.

export const RATE_PER_LITRE = 56;
export const DAYS_IN_MONTH = 30;
export const SEED_TODAY = 11;
/** Most extra litres a household can ask for on one day. */
export const MAX_EXTRA_LITRES = 10;

export type ExtraRequest = { day: number; litres: number };

export type Household = {
  id: string;
  name: string;
  litresPerDay: number;
  /** First day of the month this household is subscribed. */
  startDay: number;
  pausedDays: number[];
  deliveredDays: number[];
  /** Extra litres asked for on single days, on top of the daily subscription. */
  extras: ExtraRequest[];
};

export type DairyState = {
  today: number;
  households: Household[];
};

export type DayStatus = "delivered" | "paused" | "missed" | "pending" | "upcoming" | "inactive";

export type DairyAction =
  | { type: "toggleDelivered"; householdId: string }
  | { type: "setPause"; householdId: string; startDay: number; endDay: number; paused: boolean }
  | { type: "togglePauseDay"; householdId: string; day: number }
  | { type: "setExtra"; householdId: string; day: number; litres: number }
  | { type: "addHousehold"; name: string; litresPerDay: number }
  | { type: "advanceDay" };

export function dayRange(start: number, end: number): number[] {
  const from = Math.min(start, end);
  const to = Math.max(start, end);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export const ALL_DAYS = dayRange(1, DAYS_IN_MONTH);

// ---------- Seed data ----------

type Seed = {
  name: string;
  litresPerDay: number;
  pause?: [number, number];
  /** [day, extra litres] */
  extra?: [number, number];
};

const SEED_HOUSEHOLDS: Seed[] = [
  { name: "Sharma", litresPerDay: 1 },
  { name: "Rao", litresPerDay: 0.5 },
  { name: "Iyer", litresPerDay: 2, extra: [14, 1] },
  { name: "Khan", litresPerDay: 1, pause: [5, 9] },
  { name: "Gowda", litresPerDay: 1.5 },
  { name: "Thomas", litresPerDay: 0.5, extra: [SEED_TODAY, 0.5] },
  { name: "Bhat", litresPerDay: 1 },
  { name: "Reddy", litresPerDay: 2, pause: [20, 22] },
];

/** Households already served on this morning's round when the app opens. */
const SEED_DELIVERED_TODAY = ["Sharma", "Rao", "Iyer"];

export function createInitialState(): DairyState {
  const households = SEED_HOUSEHOLDS.map((seed): Household => {
    const pausedDays = seed.pause ? dayRange(seed.pause[0], seed.pause[1]) : [];
    const deliveredDays = dayRange(1, SEED_TODAY - 1).filter((d) => !pausedDays.includes(d));
    if (SEED_DELIVERED_TODAY.includes(seed.name)) deliveredDays.push(SEED_TODAY);
    return {
      id: seed.name.toLowerCase(),
      name: seed.name,
      litresPerDay: seed.litresPerDay,
      startDay: 1,
      pausedDays,
      deliveredDays,
      extras: seed.extra ? [{ day: seed.extra[0], litres: seed.extra[1] }] : [],
    };
  });
  return { today: SEED_TODAY, households };
}

// ---------- Per-household rules ----------

export function isPausedOn(h: Household, day: number): boolean {
  return h.pausedDays.includes(day);
}

export function isDeliveredOn(h: Household, day: number): boolean {
  return h.deliveredDays.includes(day);
}

export function dayStatus(h: Household, day: number, today: number): DayStatus {
  if (day < h.startDay) return "inactive";
  if (isDeliveredOn(h, day)) return "delivered";
  if (isPausedOn(h, day)) return "paused";
  if (day < today) return "missed";
  if (day === today) return "pending";
  return "upcoming";
}

/** A day can be paused or resumed only if it is today or later and not delivered yet. */
export function canChangePause(h: Household, day: number, today: number): boolean {
  return (
    day >= today && day >= h.startDay && day <= DAYS_IN_MONTH && !isDeliveredOn(h, day)
  );
}

/** Extra litres asked for on a day, 0 when none. */
export function extraLitresOn(h: Household, day: number): number {
  return h.extras.find((e) => e.day === day)?.litres ?? 0;
}

/** Litres to drop at the door on a day: daily subscription plus any extra request. */
export function litresOn(h: Household, day: number): number {
  return h.litresPerDay + extraLitresOn(h, day);
}

/** Extra milk can be asked for only on a day that can still change and is not paused. */
export function canRequestExtra(h: Household, day: number, today: number): boolean {
  return canChangePause(h, day, today) && !isPausedOn(h, day);
}

function sumLitres(h: Household, days: number[]): number {
  return days.reduce((total, d) => total + litresOn(h, d), 0);
}

export function deliveredLitres(h: Household): number {
  return sumLitres(h, h.deliveredDays);
}

/** Extra litres already delivered and billed. */
export function deliveredExtraLitres(h: Household): number {
  return h.deliveredDays.reduce((total, d) => total + extraLitresOn(h, d), 0);
}

/** Running bill = delivered litres x Rs 56. */
export function runningBill(h: Household): number {
  return deliveredLitres(h) * RATE_PER_LITRE;
}

/** Days still to come (today included) that will be delivered unless paused. */
function remainingDays(h: Household, today: number): number[] {
  return dayRange(Math.max(today, h.startDay), DAYS_IN_MONTH).filter(
    (d) => !isPausedOn(h, d) && !isDeliveredOn(h, d),
  );
}

export function remainingDeliveryDays(h: Household, today: number): number {
  return remainingDays(h, today).length;
}

/** Extra litres requested on days still to be delivered. */
export function pendingExtraLitres(h: Household, today: number): number {
  return remainingDays(h, today).reduce((total, d) => total + extraLitresOn(h, d), 0);
}

/** Month-end bill if every remaining unpaused day is delivered, extra requests included. */
export function projectedBill(h: Household, today: number): number {
  const litres = deliveredLitres(h) + sumLitres(h, remainingDays(h, today));
  return litres * RATE_PER_LITRE;
}

/** What the household is not billed because of its paused days. */
export function pausedSavings(h: Household): number {
  return h.pausedDays.length * h.litresPerDay * RATE_PER_LITRE;
}

// ---------- Whole-dairy summary ----------

export function summarise(state: DairyState) {
  const { households, today } = state;
  const onRoute = households.filter((h) => !isPausedOn(h, today));
  const deliveredToday = households.filter((h) => isDeliveredOn(h, today));
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  return {
    totalHouseholds: households.length,
    activeToday: onRoute.length,
    stopsDoneToday: deliveredToday.length,
    litresDeliveredToday: sum(deliveredToday.map((h) => litresOn(h, today))),
    litresPlannedToday: sum(onRoute.map((h) => litresOn(h, today))),
    monthlyRevenue: sum(households.map(runningBill)),
    totalLitres: sum(households.map(deliveredLitres)),
    totalDeliveredDays: sum(households.map((h) => h.deliveredDays.length)),
    pausedDays: sum(households.map((h) => h.pausedDays.length)),
    pausedSavings: sum(households.map(pausedSavings)),
  };
}

export type ExtraRequestRow = {
  householdId: string;
  householdName: string;
  day: number;
  litres: number;
  amount: number;
  status: DayStatus;
};

/** Every extra-milk request across the dairy, earliest day first. */
export function listExtraRequests(state: DairyState): ExtraRequestRow[] {
  return state.households
    .flatMap((h) =>
      h.extras.map((e) => ({
        householdId: h.id,
        householdName: h.name,
        day: e.day,
        litres: e.litres,
        amount: e.litres * RATE_PER_LITRE,
        status: dayStatus(h, e.day, state.today),
      })),
    )
    .sort((a, b) => a.day - b.day);
}

// ---------- State changes ----------

function updateHousehold(
  state: DairyState,
  id: string,
  change: (h: Household) => Household,
): DairyState {
  return { ...state, households: state.households.map((h) => (h.id === id ? change(h) : h)) };
}

function withPause(h: Household, days: number[], paused: boolean, today: number): Household {
  const allowed = days.filter((d) => canChangePause(h, d, today));
  const kept = h.pausedDays.filter((d) => !allowed.includes(d));
  const pausedDays = paused ? [...kept, ...allowed].sort((a, b) => a - b) : kept;
  // Pausing a day cancels any extra milk asked for on it.
  const extras = paused ? h.extras.filter((e) => !allowed.includes(e.day)) : h.extras;
  return { ...h, pausedDays, extras };
}

export function dairyReducer(state: DairyState, action: DairyAction): DairyState {
  switch (action.type) {
    case "toggleDelivered":
      return updateHousehold(state, action.householdId, (h) => {
        const day = state.today;
        if (isPausedOn(h, day) || day < h.startDay) return h;
        const deliveredDays = isDeliveredOn(h, day)
          ? h.deliveredDays.filter((d) => d !== day)
          : [...h.deliveredDays, day];
        return { ...h, deliveredDays };
      });

    case "setPause":
      return updateHousehold(state, action.householdId, (h) =>
        withPause(h, dayRange(action.startDay, action.endDay), action.paused, state.today),
      );

    case "togglePauseDay":
      return updateHousehold(state, action.householdId, (h) =>
        withPause(h, [action.day], !isPausedOn(h, action.day), state.today),
      );

    case "setExtra":
      return updateHousehold(state, action.householdId, (h) => {
        if (!canRequestExtra(h, action.day, state.today)) return h;
        const others = h.extras.filter((e) => e.day !== action.day);
        if (!(action.litres > 0)) return { ...h, extras: others };
        const litres = Math.min(action.litres, MAX_EXTRA_LITRES);
        const extras = [...others, { day: action.day, litres }].sort((a, b) => a.day - b.day);
        return { ...h, extras };
      });

    case "addHousehold": {
      const name = action.name.trim();
      if (!name || !(action.litresPerDay > 0)) return state;
      const household: Household = {
        id: `${name.toLowerCase().replace(/\s+/g, "-")}-${state.households.length + 1}`,
        name,
        litresPerDay: action.litresPerDay,
        startDay: state.today,
        pausedDays: [],
        deliveredDays: [],
        extras: [],
      };
      return { ...state, households: [...state.households, household] };
    }

    case "advanceDay":
      return state.today >= DAYS_IN_MONTH ? state : { ...state, today: state.today + 1 };
  }
}

// ---------- Formatting ----------

export function formatRupees(amount: number): string {
  return `Rs ${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function formatLitres(litres: number): string {
  return `${Number(litres.toFixed(2))} L`;
}
