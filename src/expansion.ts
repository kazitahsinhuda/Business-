import { INVESTMENT_CATALOG, PROPERTY_CATALOG, type GameState } from "./model";
import type { ActionResult } from "./economy";

function log(state: GameState, message: string): void {
  state.log.unshift(message);
  state.log = state.log.slice(0, 12);
}

export function buyProperty(state: GameState, id: string): ActionResult {
  const property = PROPERTY_CATALOG.find((item) => item.id === id);
  if (!property) return { ok: false, message: "Property not found." };
  if (state.properties.some((item) => item.id === id)) return { ok: false, message: "You already own this property." };
  if (state.cash < property.purchaseCost) return { ok: false, message: "Not enough cash for this property." };
  state.cash -= property.purchaseCost;
  state.properties.push({ ...property, purchasedOn: state.day });
  log(state, `Purchased ${property.name}. It is now available for rental income.`);
  return { ok: true, message: `${property.name} purchased. Rental income starts tomorrow.` };
}

export function marketPrice(id: string, day: number): number {
  const item = INVESTMENT_CATALOG.find((entry) => entry.id === id);
  if (!item) return 0;
  const phase = item.id === "tech-shares" ? 1.71 : item.id === "green-energy" ? 0.83 : 0.47;
  const trend = item.id === "broad-market" ? 0.00035 : item.id === "green-energy" ? 0.0005 : 0.0002;
  const cycle = Math.sin(day * phase) * item.volatility * 2.4;
  const longCycle = Math.sin(day * 0.17 + phase) * item.volatility * 1.4;
  return Math.max(1, Math.round(item.price * (1 + trend * day + cycle + longCycle)));
}

export function buyShares(state: GameState, id: string, shares = 1): ActionResult {
  const item = INVESTMENT_CATALOG.find((entry) => entry.id === id);
  if (!item || !Number.isInteger(shares) || shares < 1 || shares > 10000) return { ok: false, message: "Invalid investment order." };
  const price = marketPrice(id, state.day);
  const cost = price * shares;
  if (state.cash < cost) return { ok: false, message: `You need ${cost.toLocaleString()} cash.` };
  state.cash -= cost;
  let holding = state.investments.find((entry) => entry.id === id);
  if (!holding) {
    holding = { id, shares: 0, averageCost: 0 };
    state.investments.push(holding);
  }
  holding.averageCost = (holding.averageCost * holding.shares + cost) / (holding.shares + shares);
  holding.shares += shares;
  log(state, `Bought ${shares} share(s) of ${item.name} at $${price} each.`);
  return { ok: true, message: `Bought ${shares} share(s) of ${item.name}.` };
}

export function sellShares(state: GameState, id: string, shares = 1): ActionResult {
  const holding = state.investments.find((entry) => entry.id === id);
  const item = INVESTMENT_CATALOG.find((entry) => entry.id === id);
  if (!holding || !item || !Number.isInteger(shares) || shares < 1 || shares > holding.shares) {
    return { ok: false, message: "You do not own that many shares." };
  }
  const price = marketPrice(id, state.day);
  const proceeds = price * shares;
  holding.shares -= shares;
  state.cash += proceeds;
  if (holding.shares === 0) state.investments = state.investments.filter((entry) => entry.id !== id);
  log(state, `Sold ${shares} share(s) of ${item.name} at $${price} each.`);
  return { ok: true, message: `Sold shares for $${proceeds.toLocaleString()}.` };
}

export function takeLoan(state: GameState, amount: number): ActionResult {
  if (![500, 1000, 2000, 3000].includes(amount)) return { ok: false, message: "Choose one of the available loan amounts." };
  if (state.debt + amount > 10000) return { ok: false, message: "Your current debt limit is $10,000." };
  state.cash += amount;
  state.debt += amount;
  log(state, `Borrowed $${amount.toLocaleString()}. Daily interest is 0.5% of outstanding debt.`);
  return { ok: true, message: `Loan received: $${amount.toLocaleString()}.` };
}

export function repayLoan(state: GameState, amount: number): ActionResult {
  const payment = Math.min(amount, state.debt);
  if (payment <= 0) return { ok: false, message: "You have no outstanding loan." };
  if (state.cash < payment) return { ok: false, message: "Not enough cash to make that repayment." };
  state.cash -= payment;
  state.debt -= payment;
  log(state, `Repaid $${payment.toLocaleString()} of debt.`);
  return { ok: true, message: `Loan repayment: $${payment.toLocaleString()}.` };
}

export function dailyPropertyIncome(state: GameState): number {
  return state.properties.reduce((sum, property) => sum + property.rent - property.maintenance, 0);
}

export function dailyDebtInterest(state: GameState): number {
  return Math.ceil(state.debt * 0.005);
}

export function dailyInvestmentValue(state: GameState): number {
  return state.investments.reduce((sum, holding) => sum + marketPrice(holding.id, state.day) * holding.shares, 0);
}