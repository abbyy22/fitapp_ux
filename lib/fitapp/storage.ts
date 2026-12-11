import { DEFAULT_STATE } from "./data";
import type { FitAppState } from "./types";

const STORAGE_KEY = "fit";

export function loadState(): FitAppState {
  const savedState = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}") as Partial<FitAppState>;
  return {
    ...DEFAULT_STATE,
    ...savedState,
    routines: {
      ...DEFAULT_STATE.routines,
      ...savedState.routines,
    },
  };
}

export function saveState(state: FitAppState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}
