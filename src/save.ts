import { cloneInitialState, type GameState } from "./model";

const SAVE_KEY = "project-empire-save-v1";

export function loadGame(storage: Pick<Storage, "getItem"> = localStorage): GameState {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return cloneInitialState();
    const parsed: unknown = JSON.parse(raw);
    if (!isValidSave(parsed)) return cloneInitialState();
    return parsed;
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

function isValidSave(value: unknown): value is GameState {
  if (!value || typeof value !== "object") return false;
  const state = value as Partial<GameState>;
  return state.version === 1
    && typeof state.playerName === "string"
    && Number.isInteger(state.day) && (state.day ?? 0) >= 1
    && typeof state.cash === "number" && Number.isFinite(state.cash)
    && typeof state.lifetimeEarnings === "number"
    && !!state.job && typeof state.job.title === "string"
    && typeof state.job.salary === "number"
    && Array.isArray(state.businesses)
    && Array.isArray(state.log);
}