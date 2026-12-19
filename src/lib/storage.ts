import { SEED_STATE } from "@/data/seed";
import type { PlatformState } from "@/types/domain";

export const STORAGE_KEY = "wired_in_state_v1";
export const STATE_VERSION = 1;

export function loadStateFromStorage(): PlatformState {
  if (typeof window === "undefined") {
    return SEED_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    if (
      !parsed ||
      parsed.version !== STATE_VERSION ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.projects) ||
      !Array.isArray(parsed.posts)
    ) {
      return SEED_STATE;
    }
    return {
      ...SEED_STATE,
      ...parsed,
      directMessages: Array.isArray(parsed.directMessages)
        ? parsed.directMessages
        : SEED_STATE.directMessages,
      proHelpRequests: Array.isArray(parsed.proHelpRequests)
        ? parsed.proHelpRequests
        : SEED_STATE.proHelpRequests,
    };
  } catch {
    return SEED_STATE;
  }
}

export function saveStateToStorage(state: PlatformState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private mode storage errors
  }
}

export function resetStorageState(): PlatformState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return SEED_STATE;
}
