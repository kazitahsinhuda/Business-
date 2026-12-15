import { type EmpireContract, type GameState } from "./model";
import { calculateNetWorth } from "./world";

type ContractTemplate = Omit<EmpireContract, "claimed">;

const CONTRACTS: ContractTemplate[][] = [
  [
    { id: "first-company", title: "Build a Company", description: "Own at least one business location.", kind: "businesses", target: 1, reward: 450 },
    { id: "local-landlord", title: "Property Starter", description: "Add one property to your portfolio.", kind: "properties", target: 1, reward: 650 },
    { id: "growing-team", title: "Growing Team", description: "Employ at least three people across your locations.", kind: "employees", target: 3, reward: 550 }
  ],
  [
    { id: "regional-expansion", title: "Regional Expansion", description: "Operate at least three business locations.", kind: "businesses", target: 3, reward: 1200 },
    { id: "second-address", title: "Second Address", description: "Own at least two properties.", kind: "properties", target: 2, reward: 1400 },
    { id: "first-million-step", title: "Build Your Balance Sheet", description: "Reach a net worth of $25,000.", kind: "net-worth", target: 25000, reward: 1800 }
  ],
  [
    { id: "branch-network", title: "Branch Network", description: "Open at least two additional branches.", kind: "branches", target: 2, reward: 2200 },
    { id: "people-first", title: "People Power", description: "Employ at least eight people across your company.", kind: "employees", target: 8, reward: 2000 },
    { id: "property-builder", title: "Property Builder", description: "Own all three available property types.", kind: "properties", target: 3, reward: 2600 }
  ]
];

export function ensureContracts(state: GameState): void {
  if (state.contracts.length === 0) state.contracts = CONTRACTS[state.contractCycle % CONTRACTS.length].map((item) => ({ ...item, claimed: false }));
}

export function contractProgress(state: GameState, contract: EmpireContract): number {
  switch (contract.kind) {
    case "businesses": return state.businesses.length;
    case "branches": return state.businesses.filter((item) => item.id.includes("-branch-")).length;
    case "properties": return state.properties.length;
    case "employees": return state.businesses.reduce((sum, item) => sum + item.employees, 0);
    case "net-worth": return calculateNetWorth(state);
  }
}

export function claimContract(state: GameState, id: string): { ok: boolean; message: string } {
  ensureContracts(state);
  const contract = state.contracts.find((item) => item.id === id);
  if (!contract) return { ok: false, message: "Contract not found." };
  if (contract.claimed) return { ok: false, message: "This contract has already been claimed." };
  const progress = contractProgress(state, contract);
  if (progress < contract.target) return { ok: false, message: "Complete the contract objective first." };
  contract.claimed = true;
  state.cash += contract.reward;
  state.reputation += Math.max(5, Math.floor(contract.reward / 100));
  state.log.unshift(`Contract completed: ${contract.title}. Reward: $${contract.reward} and reputation.`);
  state.log = state.log.slice(0, 12);
  if (state.contracts.every((item) => item.claimed)) {
    state.contractCycle += 1;
    state.contracts = CONTRACTS[state.contractCycle % CONTRACTS.length].map((item) => ({ ...item, id: `${item.id}-${state.contractCycle}`, claimed: false }));
  }
  return { ok: true, message: `Contract completed. You received $${contract.reward}.` };
}

export function headquartersUpgradeCost(level: number): number {
  return [5000, 25000, 100000][level] ?? Number.POSITIVE_INFINITY;
}

export function upgradeHeadquarters(state: GameState): { ok: boolean; message: string } {
  if (state.headquartersLevel >= 3) return { ok: false, message: "Your headquarters is already at maximum level." };
  const cost = headquartersUpgradeCost(state.headquartersLevel);
  if (state.cash < cost) return { ok: false, message: `Headquarters upgrade requires $${cost.toLocaleString()}.` };
  state.cash -= cost;
  state.headquartersLevel += 1;
  state.reputation += 10 * state.headquartersLevel;
  state.log.unshift(`Headquarters upgraded to level ${state.headquartersLevel}. Company-wide business efficiency improved.`);
  state.log = state.log.slice(0, 12);
  return { ok: true, message: `Headquarters upgraded to level ${state.headquartersLevel}.` };
}

export function headquartersBusinessBonus(level: number): number {
  return 1 + Math.min(3, Math.max(0, level)) * 0.05;
}

const ACHIEVEMENTS = [
  { id: "first-business", title: "First Steps", test: (s: GameState) => s.businesses.length >= 1 },
  { id: "branch-owner", title: "Expanding Footprint", test: (s: GameState) => s.businesses.some((b) => b.id.includes("-branch-")) },
  { id: "property-owner", title: "Property Investor", test: (s: GameState) => s.properties.length >= 1 },
  { id: "team-builder", title: "Team Builder", test: (s: GameState) => s.businesses.reduce((n, b) => n + b.employees, 0) >= 5 },
  { id: "headquarters", title: "Head Office", test: (s: GameState) => s.headquartersLevel >= 1 },
  { id: "millionaire", title: "Seven-Figure Empire", test: (s: GameState) => calculateNetWorth(s) >= 1000000 }
];

export function refreshAchievements(state: GameState): void {
  for (const achievement of ACHIEVEMENTS) {
    if (!state.achievements.includes(achievement.id) && achievement.test(state)) {
      state.achievements.push(achievement.id);
      state.reputation += 15;
      state.log.unshift(`Achievement unlocked: ${achievement.title}. Reputation +15.`);
    }
  }
  state.log = state.log.slice(0, 12);
}

export function achievementTitle(id: string): string {
  return ACHIEVEMENTS.find((item) => item.id === id)?.title ?? "Unknown achievement";
}
