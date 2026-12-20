import type { PlatformState } from "@/types/domain";

export const EMPTY_STATE: PlatformState = {
  version: 2,
  currentUserId: null,
  users: [],
  projects: [],
  posts: [],
  projectComments: [],
  news: [],
  notifications: [],
  directMessages: [],
  proHelpRequests: [],
};
