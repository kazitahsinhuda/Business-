export type Job = {
  title: string;
  salary: number;
  nextTitle: string;
  nextSalary: number;
  promotionDays: number;
};

export type Business = {
  id: string;
  name: string;
  kind: string;
  purchaseCost: number;
  revenue: number;
  supplies: number;
  wages: number;
  level: number;
  employees: number;
};

export type GameState = {
  version: 1;
  playerName: string;
  day: number;
  cash: number;
  lifetimeEarnings: number;
  job: Job;
  daysInRole: number;
  businesses: Business[];
  log: string[];
};

export const STARTING_STATE: GameState = {
  version: 1,
  playerName: "Alex",
  day: 1,
  cash: 1200,
  lifetimeEarnings: 0,
  job: {
    title: "Office Assistant",
    salary: 180,
    nextTitle: "Office Coordinator",
    nextSalary: 245,
    promotionDays: 7
  },
  daysInRole: 0,
  businesses: [],
  log: ["Day 1: A new chapter begins. You have $1,200 and a steady job."]
};

export const BUSINESS_CATALOG = [
  { id: "coffee-cart", name: "Coffee Cart", kind: "Food & Drink", purchaseCost: 900, revenue: 145, supplies: 42, wages: 38 },
  { id: "corner-store", name: "Corner Store", kind: "Retail", purchaseCost: 2400, revenue: 280, supplies: 105, wages: 72 },
  { id: "design-studio", name: "Design Studio", kind: "Services", purchaseCost: 5200, revenue: 510, supplies: 55, wages: 190 }
] as const;

export function cloneInitialState(): GameState {
  return structuredClone(STARTING_STATE);
}