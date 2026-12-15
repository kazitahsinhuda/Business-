import { LUXURY_CATALOG, type GameState } from "./model";
import { marketPrice } from "./expansion";

export type WorldEvent = {
  id: string;
  name: string;
  description: string;
  businessMultiplier: number;
};

export const WORLD_EVENTS: WorldEvent[] = [
  { id: "steady-market", name: "Steady Market", description: "Business activity is normal today.", businessMultiplier: 1 },
  { id: "city-festival", name: "City Festival", description: "More customers are out spending. Business income rises 15%.", businessMultiplier: 1.15 },
  { id: "market-boom", name: "Market Boom", description: "A wave of optimism boosts business income by 10%.", businessMultiplier: 1.1 },
  { id: "quiet-week", name: "Quiet Period", description: "Demand is softer. Business income falls 10%.", businessMultiplier: 0.9 },
  { id: "supply-disruption", name: "Supply Disruption", description: "Operating conditions are difficult. Business income falls 7%.", businessMultiplier: 0.93 }
];

export function getWorldEvent(day: number): WorldEvent {
  const cycle = Math.floor(Math.max(1, day) / 3) % WORLD_EVENTS.length;
  return WORLD_EVENTS[cycle];
}

export function dailyWorldBusinessIncome(state: GameState, baseIncome: number): number {
  return Math.round(baseIncome * getWorldEvent(state.day).businessMultiplier);
}

export function dailyLuxuryUpkeep(state: GameState): number {
  return state.luxuryAssets.reduce((total, id) => {
    const item = LUXURY_CATALOG.find((entry) => entry.id === id);
    return total + (item?.upkeep ?? 0);
  }, 0);
}

export function calculateNetWorth(state: GameState): number {
  const businessValue = state.businesses.reduce((sum, item) => sum + item.purchaseCost + (item.level - 1) * item.purchaseCost * 0.35, 0);
  const propertyValue = state.properties.reduce((sum, item) => sum + item.purchaseCost, 0);
  const investmentValue = state.investments.reduce((sum, item) => sum + item.shares * marketPrice(item.id, state.day), 0);
  const luxuryValue = state.luxuryAssets.reduce((sum, id) => sum + (LUXURY_CATALOG.find((item) => item.id === id)?.price ?? 0), 0);
  return Math.round(state.cash + businessValue + propertyValue + investmentValue + luxuryValue - state.debt);
}

export function empireRank(netWorth: number): { title: string; next: number | null; prestige: number } {
  if (netWorth >= 1000000) return { title: "Global Magnate", next: null, prestige: 100 };
  if (netWorth >= 250000) return { title: "Tycoon", next: 1000000, prestige: 60 };
  if (netWorth >= 50000) return { title: "Business Mogul", next: 250000, prestige: 30 };
  if (netWorth >= 10000) return { title: "Founder", next: 50000, prestige: 10 };
  return { title: "Rising Entrepreneur", next: 10000, prestige: 0 };
}

export function buyLuxury(state: GameState, id: string): { ok: boolean; message: string } {
  const item = LUXURY_CATALOG.find((entry) => entry.id === id);
  if (!item) return { ok: false, message: "Luxury item not found." };
  if (state.luxuryAssets.includes(id)) return { ok: false, message: "You already own this item." };
  if (state.cash < item.price) return { ok: false, message: "Not enough cash for this purchase." };
  state.cash -= item.price;
  state.luxuryAssets.push(id);
  refreshEmpireProgress(state);
  state.log.unshift(`Purchased ${item.name}. Daily upkeep: $${item.upkeep}.`);
  state.log = state.log.slice(0, 12);
  return { ok: true, message: `${item.name} is now yours.` };
}

export function refreshEmpireProgress(state: GameState): void {
  const rank = empireRank(calculateNetWorth(state));
  const luxuryPrestige = state.luxuryAssets.reduce((sum, id) => sum + (LUXURY_CATALOG.find((item) => item.id === id)?.prestige ?? 0), 0);
  state.prestige = Math.max(state.prestige, rank.prestige + luxuryPrestige);
}
