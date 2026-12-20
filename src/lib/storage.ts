import { EMPTY_STATE } from "@/lib/emptyState";
import type { PlatformState } from "@/types/domain";

export const STORAGE_KEY = "wired_in_state_v2";
export const STATE_VERSION = 2;

export function loadStateFromStorage(): PlatformState {
  if (typeof window === "undefined") {
    return EMPTY_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<PlatformState>;
    if (
      !parsed ||
      parsed.version !== STATE_VERSION ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.projects) ||
      !Array.isArray(parsed.posts)
    ) {
      return EMPTY_STATE;
    }
    return {
      ...EMPTY_STATE,
      ...parsed,
      directMessages: Array.isArray(parsed.directMessages)
        ? parsed.directMessages
        : [],
      proHelpRequests: Array.isArray(parsed.proHelpRequests)
        ? parsed.proHelpRequests
        : [],
    };
  } catch {
    return EMPTY_STATE;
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
  return EMPTY_STATE;
}
