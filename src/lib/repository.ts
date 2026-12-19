import type { PlatformState } from "@/types/domain";
import {
  loadStateFromStorage,
  resetStorageState,
  saveStateToStorage,
} from "./storage";

/**
 * DataRepository kapslar in all datalagring.
 * I v1 används localStorage via localRepository.
 * För produktion & framtida iOS-app byts denna implementation mot
 * Supabase/Postgres + REST API (/api/*) utan att UI-komponenter behöver skrivas om.
 */
export interface DataRepository {
  load(): PlatformState;
  save(state: PlatformState): void;
  reset(): PlatformState;
}

export const localRepository: DataRepository = {
  load: loadStateFromStorage,
  save: saveStateToStorage,
  reset: resetStorageState,
};
