import { BUSINESS_CATALOG, type Business, type GameState } from "./model";
import { dailyDebtInterest, dailyPropertyIncome } from "./expansion";
import { dailyLuxuryUpkeep, dailyWorldBusinessIncome, getWorldEvent, refreshEmpireProgress } from "./world";
import { headquartersBusinessBonus, refreshAchievements } from "./progression";

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

function addLog(state: GameState, message: string): void {
  state.log.unshift(message);
  state.log = state.log.slice(0, 12);
}

export function buyBusiness(state: GameState, catalogId: string): ActionResult {
  const item = BUSINESS_CATALOG.find((entry) => entry.id === catalogId);
  if (!item) return { ok: false, message: "That business is not available." };
  if (state.businesses.some((business) => business.id === item.id)) return { ok: false, message: "You already own this business." };
  if (state.cash < item.purchaseCost) return { ok: false, message: "Not enough cash yet." };
  state.cash -= item.purchaseCost;
  state.businesses.push({ ...item, level: 1, employees: 1 });
  addLog(state, `You opened ${item.name}. Your first business is live!`);
  return { ok: true, message: `${item.name} is now yours.` };
}

export function upgradeBusiness(state: GameState, id: string): ActionResult {
  const business = state.businesses.find((entry) => entry.id === id);
  if (!business) return { ok: false, message: "Business not found." };
  const cost = upgradeCost(business);
  if (state.cash < cost) return { ok: false, message: `Upgrade costs $${cost}.` };
  state.cash -= cost;
  business.level += 1;
  addLog(state, `${business.name} upgraded to level ${business.level}.`);
  return { ok: true, message: `${business.name} upgraded.` };
}

export function hireEmployee(state: GameState, id: string): ActionResult {
  const business = state.businesses.find((entry) => entry.id === id);
  if (!business) return { ok: false, message: "Business not found." };
  if (business.employees >= 8) return { ok: false, message: "This location has reached its team limit." };
  const signingCost = 100 + business.employees * 50;
  if (state.cash < signingCost) return { ok: false, message: `Hiring requires $${signingCost} upfront.` };
  state.cash -= signingCost;
  business.employees += 1;
  addLog(state, `You hired a team member at ${business.name}.`);
  return { ok: true, message: "New team member hired." };
}

export function branchCost(state: GameState, business: Business): number {
  return Math.round(business.purchaseCost * (1.15 + state.businesses.length * 0.15));
}

export function openBranch(state: GameState, id: string): ActionResult {
  const source = state.businesses.find((entry) => entry.id === id);
  if (!source) return { ok: false, message: "Business not found." };
  if (state.businesses.length >= 100) return { ok: false, message: "Your current management limit is 100 locations." };
  const cost = branchCost(state, source);
  if (state.cash < cost) return { ok: false, message: `Opening this branch costs ${cost.toLocaleString()}.` };
  const branchNumber = state.businesses.length + 1;
  const branch: Business = {
    ...source,
    id: `${source.id}-branch-${branchNumber}`,
    name: `${source.name} Branch ${branchNumber}`,
    purchaseCost: cost,
    level: 1,
    employees: 1
  };
  state.cash -= cost;
  state.businesses.push(branch);
  addLog(state, `Opened ${branch.name}. Your company now operates ${state.businesses.length} locations.`);
  return { ok: true, message: `${branch.name} is open.` };
}

export function dailyBusinessProfit(business: Business): number {
  const scale = 1 + (business.level - 1) * 0.55;
  const extraWages = Math.max(0, business.employees - 1) * 28;
  return Math.round(business.revenue * scale - business.supplies * scale - business.wages - extraWages);
}

export function upgradeCost(business: Business): number {
  return Math.round(business.purchaseCost * (0.55 + business.level * 0.25));
}

export function advanceDay(state: GameState): ActionResult {
  const salary = state.job.salary;
  const livingCosts = 65;
  const baseBusinessIncome = state.businesses.reduce((total, business) => total + dailyBusinessProfit(business), 0);
  const managedBusinessIncome = Math.round(baseBusinessIncome * headquartersBusinessBonus(state.headquartersLevel));
  const businessIncome = dailyWorldBusinessIncome(state, managedBusinessIncome);
  const luxuryUpkeep = dailyLuxuryUpkeep(state);
  const event = getWorldEvent(state.day);
  const propertyNet = dailyPropertyIncome(state);
  const interest = dailyDebtInterest(state);
  const taxableIncome = Math.max(0, salary + businessIncome + propertyNet);
  const taxes = Math.floor(taxableIncome * 0.08);
  const net = salary + businessIncome + propertyNet - livingCosts - interest - taxes - luxuryUpkeep;

  state.cash += net;
  state.lifetimeEarnings += Math.max(0, salary + businessIncome + propertyNet);
  state.day += 1;
  state.daysInRole += 1;
  refreshEmpireProgress(state);
  refreshAchievements(state);

  if (state.daysInRole >= state.job.promotionDays) {
    const previous = state.job.title;
    state.job = {
      title: state.job.nextTitle,
      salary: state.job.nextSalary,
      nextTitle: "Department Manager",
      nextSalary: Math.round(state.job.nextSalary * 1.35),
      promotionDays: 12
    };
    state.daysInRole = 0;
    addLog(state, `Promotion! ${previous} → ${state.job.title}. Daily salary is now $${state.job.salary}.`);
  }

  addLog(state, `Day ${state.day}: salary +$${salary}, business +$${businessIncome}, property net +${propertyNet}, living -$65, tax -${taxes}, loan interest -${interest}, luxury upkeep -${luxuryUpkeep}. ${event.name}: ${event.description} Net ${net >= 0 ? "+" : "-"}$${Math.abs(net)}.`);
  return { ok: true, message: `New day. ${event.name}. Net change: ${net >= 0 ? "+" : "-"}${Math.abs(net)}.` };
}