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

export type Property = {
  id: string;
  name: string;
  type: string;
  purchaseCost: number;
  rent: number;
  maintenance: number;
};

export type PropertyHolding = Property & { purchasedOn: number };

export type InvestmentHolding = { id: string; shares: number; averageCost: number };

export type EmpireContract = { id: string; title: string; description: string; kind: "businesses" | "branches" | "properties" | "employees" | "net-worth"; target: number; reward: number; claimed: boolean };

export type GameState = {
  version: 1;
  playerName: string;
  day: number;
  cash: number;
  lifetimeEarnings: number;
  job: Job;
  daysInRole: number;
  businesses: Business[];
  properties: PropertyHolding[];
  investments: InvestmentHolding[];
  debt: number;
  worldEventId: string;
  luxuryAssets: string[];
  prestige: number;
  reputation: number;
  contracts: EmpireContract[];
  contractCycle: number;
  headquartersLevel: number;
  achievements: string[];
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
  properties: [],
  investments: [],
  debt: 0,
  worldEventId: "steady-market",
  luxuryAssets: [],
  prestige: 0,
  reputation: 0,
  contracts: [],
  contractCycle: 0,
  headquartersLevel: 0,
  achievements: [],
  log: ["Day 1: A new chapter begins. You have $1,200 and a steady job."]
};

export const BUSINESS_CATALOG = [
  { id: "coffee-cart", name: "Coffee Cart", kind: "Food & Drink", purchaseCost: 900, revenue: 145, supplies: 42, wages: 38 },
  { id: "corner-store", name: "Corner Store", kind: "Retail", purchaseCost: 2400, revenue: 280, supplies: 105, wages: 72 },
  { id: "design-studio", name: "Design Studio", kind: "Services", purchaseCost: 5200, revenue: 510, supplies: 55, wages: 190 }
] as const;

export const PROPERTY_CATALOG: Property[] = [
  { id: "studio-flat", name: "Studio Apartment", type: "Residential", purchaseCost: 6000, rent: 58, maintenance: 13 },
  { id: "city-apartment", name: "City Apartment", type: "Residential", purchaseCost: 14500, rent: 132, maintenance: 29 },
  { id: "small-office", name: "Small Office Unit", type: "Commercial", purchaseCost: 22000, rent: 205, maintenance: 48 }
];

export const INVESTMENT_CATALOG = [
  { id: "broad-market", name: "Broad Market Fund", price: 500, risk: "Low", volatility: 0.012 },
  { id: "tech-shares", name: "Technology Shares", price: 250, risk: "High", volatility: 0.035 },
  { id: "green-energy", name: "Green Energy Fund", price: 350, risk: "Medium", volatility: 0.022 }
] as const;

export function cloneInitialState(): GameState {
  return structuredClone(STARTING_STATE);
}

export const LUXURY_CATALOG = [
  { id: "executive-car", name: "Executive Car", price: 18000, upkeep: 18, prestige: 2, description: "A premium vehicle for the next level of business." },
  { id: "sports-car", name: "Sports Car", price: 65000, upkeep: 55, prestige: 5, description: "A high-performance symbol of success." },
  { id: "penthouse", name: "Skyline Penthouse", price: 120000, upkeep: 95, prestige: 8, description: "A landmark home above the city." },
  { id: "yacht", name: "Private Yacht", price: 250000, upkeep: 160, prestige: 12, description: "A serious luxury purchase for a major empire." }
] as const;
