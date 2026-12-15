import { cloneInitialState, type GameState } from "./model";

const SAVE_KEY = "project-empire-save-v1";

export function loadGame(storage: Pick<Storage, "getItem"> = localStorage): GameState {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return cloneInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidBaseSave(parsed)) return cloneInitialState();
    const legacy = parsed as Partial<GameState>;
    return {
      ...cloneInitialState(),
      ...legacy,
      properties: Array.isArray(legacy.properties) ? legacy.properties : [],
      investments: Array.isArray(legacy.investments) ? legacy.investments : [],
      debt: typeof legacy.debt === "number" && Number.isFinite(legacy.debt) && legacy.debt >= 0 ? legacy.debt : 0,
      worldEventId: typeof legacy.worldEventId === "string" ? legacy.worldEventId : "steady-market",
      luxuryAssets: Array.isArray(legacy.luxuryAssets) ? legacy.luxuryAssets.filter((id): id is string => typeof id === "string") : [],
      prestige: typeof legacy.prestige === "number" && Number.isFinite(legacy.prestige) && legacy.prestige >= 0 ? legacy.prestige : 0,
      reputation: typeof legacy.reputation === "number" && Number.isFinite(legacy.reputation) && legacy.reputation >= 0 ? legacy.reputation : 0,
      contracts: Array.isArray(legacy.contracts) ? legacy.contracts.filter((item) => item && typeof item.id === "string" && typeof item.target === "number" && typeof item.reward === "number") : [],
      contractCycle: Number.isInteger(legacy.contractCycle) && (legacy.contractCycle ?? -1) >= 0 ? legacy.contractCycle! : 0,
      headquartersLevel: Number.isInteger(legacy.headquartersLevel) && (legacy.headquartersLevel ?? -1) >= 0 && (legacy.headquartersLevel ?? 4) <= 3 ? legacy.headquartersLevel! : 0,
      achievements: Array.isArray(legacy.achievements) ? legacy.achievements.filter((id): id is string => typeof id === "string") : []
    };
  } catch {
    return cloneInitialState();
  }
}

export function saveGame(state: GameState, storage: Pick<Storage, "setItem"> = localStorage): boolean {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function isValidBaseSave(value: unknown): value is Partial<GameState> {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<GameState>;
  return state.version === 1
    && typeof state.playerName === "string"
    && Number.isInteger(state.day) && (state.day ?? 0) >= 1
    && typeof state.cash === "number" && Number.isFinite(state.cash)
    && typeof state.lifetimeEarnings === "number" && Number.isFinite(state.lifetimeEarnings)
    && !!state.job && typeof state.job.title === "string"
    && typeof state.job.salary === "number" && Number.isFinite(state.job.salary)
    && Array.isArray(state.businesses)
    && Array.isArray(state.log);
}