"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { EMPTY_STATE } from "@/lib/emptyState";
import { slugify } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  dbAddMilestone,
  dbAddPostReply,
  dbAddProjectComment,
  dbCreateNotification,
  dbCreatePost,
  dbCreateProject,
  dbDeletePost,
  dbDeletePostReply,
  dbDeleteProjectComment,
  dbMarkAllNotificationsRead,
  dbMarkConversationRead,
  dbSendDirectMessage,
  dbToggleCommentLike,
  dbTogglePostRelation,
  dbToggleProjectRelation,
  dbToggleUserFollow,
  dbUpdateProfile,
  dbUpdateProject,
  fetchPlatformData,
  makeUuid,
} from "@/lib/supabase/db";
import type {
  BannerPreset,
  Milestone,
  PlatformState,
  Post,
  PostMilestone,
  ProHelpStatus,
  Project,
  ProjectCategory,
  ProjectStage,
  User,
} from "@/types/domain";

export interface CreatePostInput {
  content: string;
  tags: string[];
  projectId?: string;
  milestone?: PostMilestone;
}

export interface CreateProjectInput {
  name: string;
  tagline: string;
  category: ProjectCategory;
  stage: ProjectStage;
  city: string;
  website?: string;
  founderTitle: string;
  description: string;
  businessModel: string;
  lookingFor: string;
  monthlyRevenueSek: number | null;
  revenueLabel: string;
  revenueDelta?: string;
  tags: string[];
  bannerPreset: BannerPreset;
  logoUrl?: string;
  firstMilestoneTitle?: string;
  firstMilestoneDescription?: string;
  shareLaunchPost: boolean;
}

export interface UpdateProjectInput {
  name?: string;
  tagline: string;
  description: string;
  businessModel: string;
  lookingFor: string;
  category?: ProjectCategory;
  stage: ProjectStage;
  city?: string;
  teamSize?: string;
  website?: string;
  revenueLabel: string;
  revenueDelta?: string;
  monthlyRevenueSek: number | null;
  bannerPreset?: BannerPreset;
  bannerUrl?: string | null;
  logoUrl?: string | null;
}

export interface UpdateUserInput {
  name: string;
  handle?: string;
  headline: string;
  bio: string;
  city: string;
  website?: string;
  avatarUrl?: string;
  role: User["role"];
  ambitionTags: string[];
  onboarded?: boolean;
}

interface PlatformContextValue {
  state: PlatformState;
  currentUser: User | null;
  isLoading: boolean;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  isSupabaseMode: boolean;
  authEmail: string | null;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  refreshData: () => Promise<void>;
  getUserById: (id: string) => User | undefined;
  getUserByHandle: (handle: string) => User | undefined;
  getProjectById: (id: string) => Project | undefined;
  getProjectBySlug: (slug: string) => Project | undefined;

  // Posts
  createPost: (input: CreatePostInput) => Post | null;
  deletePost: (postId: string) => void;
  toggleLikePost: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  addPostReply: (postId: string, content: string) => void;
  deletePostReply: (postId: string, replyId: string) => void;

  // Projects
  createProject: (input: CreateProjectInput) => Project | null;
  updateProject: (projectId: string, input: UpdateProjectInput) => void;
  toggleFollowProject: (projectId: string) => void;
  toggleUpvoteProject: (projectId: string) => void;
  addMilestone: (
    projectId: string,
    milestone: Omit<Milestone, "id">
  ) => void;
  addProjectComment: (projectId: string, content: string) => void;
  deleteProjectComment: (commentId: string) => void;
  toggleLikeProjectComment: (commentId: string) => void;

  // Users
  toggleFollowUser: (targetUserId: string) => void;
  updateCurrentUser: (input: UpdateUserInput) => Promise<void>;

  // Direct Messages & Pro Help
  sendDirectMessage: (recipientId: string, content: string) => void;
  markConversationRead: (otherUserId: string) => void;
  submitProHelpRequest: (topic: string, message: string) => void;
  updateProHelpStatus: (id: string, status: ProHelpStatus) => void;

  // Notifications
  markAllNotificationsRead: () => void;

  // Global UI state
  isComposerOpen: boolean;
  composerDefaultProjectId?: string;
  openComposer: (defaultProjectId?: string) => void;
  closeComposer: () => void;
  isCommandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  activeNewsId: string | null;
  setActiveNewsId: (id: string | null) => void;
  isAuthModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(EMPTY_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const isSupabaseMode = isSupabaseConfigured();

  const [isComposerOpen, setComposerOpen] = useState(false);
  const [composerDefaultProjectId, setComposerDefaultProjectId] = useState<
    string | undefined
  >(undefined);
  const [isCommandOpen, setCommandOpen] = useState(false);
  const [activeNewsId, setActiveNewsId] = useState<string | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const loadFromSupabase = useCallback(
    async (userId: string | null) => {
      try {
        const nextState = await fetchPlatformData(userId);
        setState(nextState);
      } catch {
        showToast("Kunde inte hämta data från servern.");
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  const refreshData = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }
    const { data } = await supabase.auth.getUser();
    setAuthEmail(data.user?.email ?? null);
    await loadFromSupabase(data.user?.id ?? null);
  }, [loadFromSupabase]);

  useEffect(() => {
    if (!isSupabaseMode) {
      setIsLoading(false);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    let active = true;

    void supabase.auth
      .getUser()
      .then(
        async (res: {
          data: {
            user: { id: string; email?: string } | null;
          };
        }) => {
          if (!active) return;
          const user = res.data.user;
          setAuthEmail(user?.email ?? null);
          await loadFromSupabase(user?.id ?? null);
        }
      );

    const { data: listener } = supabase.auth.onAuthStateChange(
      (
        _event: string,
        session: { user: { id: string; email?: string } } | null
      ) => {
        if (!active) return;
        const user = session?.user ?? null;
        setAuthEmail(user?.email ?? null);
        void loadFromSupabase(user?.id ?? null);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [isSupabaseMode, loadFromSupabase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.users, state.currentUserId]);

  const requireAuth = useCallback(
    (actionLabel: string): User | null => {
      if (!currentUser) {
        setAuthModalOpen(true);
        showToast(`Logga in för att ${actionLabel}`);
        return null;
      }
      return currentUser;
    },
    [currentUser, showToast]
  );

  const openComposer = useCallback(
    (defaultProjectId?: string) => {
      if (!currentUser) {
        setAuthModalOpen(true);
        showToast("Logga in för att publicera inlägg");
        return;
      }
      setComposerDefaultProjectId(defaultProjectId);
      setComposerOpen(true);
    },
    [currentUser, showToast]
  );

  const closeComposer = useCallback(() => {
    setComposerOpen(false);
    setComposerDefaultProjectId(undefined);
  }, []);

  const unreadNotificationsCount = useMemo(
    () => (currentUser ? state.notifications.filter((n) => !n.read).length : 0),
    [state.notifications, currentUser]
  );

  const unreadMessagesCount = useMemo(
    () =>
      currentUser
        ? state.directMessages.filter(
            (m) => m.recipientId === currentUser.id && !m.read
          ).length
        : 0,
    [state.directMessages, currentUser]
  );

  const getUserById = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users]
  );

  const getUserByHandle = useCallback(
    (handle: string) => {
      const normalized = handle.replace(/^@/, "").toLowerCase();
      return state.users.find((u) => u.handle.toLowerCase() === normalized);
    },
    [state.users]
  );

  const getProjectById = useCallback(
    (id: string) => state.projects.find((p) => p.id === id),
    [state.projects]
  );

  const getProjectBySlug = useCallback(
    (slug: string) =>
      state.projects.find((p) => p.slug.toLowerCase() === slug.toLowerCase()),
    [state.projects]
  );

  const handleDbError = useCallback(
    (err?: string) => {
      if (!err) return;
      showToast(`Kunde inte spara: ${err}`);
      void refreshData();
    },
    [showToast, refreshData]
  );

  // --------------------------------------------------------------------------
  // Posts
  // --------------------------------------------------------------------------

  const createPost = useCallback(
    (input: CreatePostInput): Post | null => {
      const user = requireAuth("publicera inlägg");
      if (!user) return null;

      const newPost: Post = {
        id: makeUuid(),
        authorId: user.id,
        content: input.content.trim(),
        createdAt: new Date().toISOString(),
        tags: input.tags,
        projectId: input.projectId || undefined,
        milestone: input.milestone,
        likeBaseCount: 0,
        likedByIds: [],
        repostBaseCount: 0,
        repostedByIds: [],
        bookmarkedByIds: [],
        views: 0,
        replies: [],
      };

      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
      }));
      showToast("Inlägg publicerat");

      void dbCreatePost(newPost).then((res) => handleDbError(res.error));
      return newPost;
    },
    [requireAuth, showToast, handleDbError]
  );

  const deletePost = useCallback(
    (postId: string) => {
      const user = requireAuth("ta bort inlägg");
      if (!user) return;
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== postId),
      }));
      showToast("Inlägg raderat");
      void dbDeletePost(postId).then((res) => handleDbError(res.error));
    },
    [requireAuth, showToast, handleDbError]
  );

  const toggleLikePost = useCallback(
    (postId: string) => {
      const user = requireAuth("gilla inlägg");
      if (!user) return;

      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const shouldAdd = !target.likedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            likedByIds: shouldAdd
              ? [...post.likedByIds, user.id]
              : post.likedByIds.filter((id) => id !== user.id),
          };
        }),
      }));

      void dbTogglePostRelation("post_likes", postId, user.id, shouldAdd).then(
        (res) => {
          if (res.error) handleDbError(res.error);
          else if (shouldAdd && target.authorId !== user.id) {
            void dbCreateNotification({
              recipientId: target.authorId,
              actorId: user.id,
              kind: "like",
              message: `${user.name} gillade ditt inlägg`,
              href: `/u/${user.handle}`,
            });
          }
        }
      );
    },
    [requireAuth, state.posts, handleDbError]
  );

  const toggleRepost = useCallback(
    (postId: string) => {
      const user = requireAuth("dela inlägg");
      if (!user) return;

      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const shouldAdd = !target.repostedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            repostedByIds: shouldAdd
              ? [...post.repostedByIds, user.id]
              : post.repostedByIds.filter((id) => id !== user.id),
          };
        }),
      }));

      void dbTogglePostRelation(
        "post_reposts",
        postId,
        user.id,
        shouldAdd
      ).then((res) => handleDbError(res.error));
    },
    [requireAuth, state.posts, handleDbError]
  );

  const toggleBookmarkPost = useCallback(
    (postId: string) => {
      const user = requireAuth("spara inlägg");
      if (!user) return;

      const target = state.posts.find((p) => p.id === postId);
      if (!target) return;
      const shouldAdd = !target.bookmarkedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) => {
          if (post.id !== postId) return post;
          return {
            ...post,
            bookmarkedByIds: shouldAdd
              ? [...post.bookmarkedByIds, user.id]
              : post.bookmarkedByIds.filter((id) => id !== user.id),
          };
        }),
      }));
      showToast(
        shouldAdd ? "Sparat i dina bokmärken" : "Borttaget från sparade"
      );

      void dbTogglePostRelation(
        "post_bookmarks",
        postId,
        user.id,
        shouldAdd
      ).then((res) => handleDbError(res.error));
    },
    [requireAuth, state.posts, showToast, handleDbError]
  );

  const addPostReply = useCallback(
    (postId: string, content: string) => {
      const user = requireAuth("svara på inlägg");
      if (!user) return;
      const trimmed = content.trim();
      if (!trimmed) return;

      const target = state.posts.find((p) => p.id === postId);
      const reply = {
        id: makeUuid(),
        postId,
        authorId: user.id,
        content: trimmed,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) =>
          post.id === postId
            ? { ...post, replies: [...post.replies, reply] }
            : post
        ),
      }));
      showToast("Svar skickat");

      void dbAddPostReply(reply).then((res) => {
        if (res.error) handleDbError(res.error);
        else if (target && target.authorId !== user.id) {
          void dbCreateNotification({
            recipientId: target.authorId,
            actorId: user.id,
            kind: "comment",
            message: `${user.name} svarade på ditt inlägg`,
            href: `/u/${user.handle}`,
          });
        }
      });
    },
    [requireAuth, state.posts, showToast, handleDbError]
  );

  const deletePostReply = useCallback(
    (postId: string, replyId: string) => {
      const user = requireAuth("ta bort svar");
      if (!user) return;
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) =>
          post.id === postId
            ? { ...post, replies: post.replies.filter((r) => r.id !== replyId) }
            : post
        ),
      }));
      void dbDeletePostReply(replyId).then((res) => handleDbError(res.error));
    },
    [requireAuth, handleDbError]
  );

  // --------------------------------------------------------------------------
  // Projects
  // --------------------------------------------------------------------------

  const createProject = useCallback(
    (input: CreateProjectInput): Project | null => {
      const user = requireAuth("skapa en projektprofil");
      if (!user) return null;

      const baseSlug = slugify(input.name) || "projekt";
      let finalSlug = baseSlug;
      let counter = 2;
      while (state.projects.some((p) => p.slug === finalSlug)) {
        finalSlug = `${baseSlug}-${counter}`;
        counter += 1;
      }

      const nowIso = new Date().toISOString();
      const monthLabel = new Date().toLocaleDateString("sv-SE", {
        month: "short",
        year: "numeric",
      });

      const milestones: Milestone[] = input.firstMilestoneTitle?.trim()
        ? [
            {
              id: makeUuid(),
              title: input.firstMilestoneTitle.trim(),
              date: monthLabel,
              description:
                input.firstMilestoneDescription?.trim() ||
                "Första publicerade milstolpen på wired.in.",
              metricBadge: input.revenueLabel || input.stage,
              kind: "launch",
            },
          ]
        : [
            {
              id: makeUuid(),
              title: "Projektprofil lanserad på wired.in",
              date: monthLabel,
              description: `${input.name} är nu live för feedback och nya kontakter.`,
              metricBadge: input.stage,
              kind: "launch",
            },
          ];

      const metrics = [
        {
          label: "Intäkt / Status",
          value: input.revenueLabel.trim() || "Pre-revenue",
          delta: input.revenueDelta?.trim() || undefined,
          positive: true,
          sublabel: "Egenrapporterad",
        },
        {
          label: "Fas",
          value: input.stage,
          sublabel: input.category,
        },
        {
          label: "Stad",
          value: input.city.trim() || "Stockholm",
          sublabel: "Bas",
        },
        {
          label: "Startat",
          value: monthLabel,
          sublabel: "Team: 1 person",
        },
      ];

      const founderTitle = input.founderTitle.trim() || "Grundare";

      const newProject: Project = {
        id: makeUuid(),
        slug: finalSlug,
        name: input.name.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        businessModel:
          input.businessModel.trim() || "Under utveckling / definieras.",
        lookingFor:
          input.lookingFor.trim() ||
          "Feedback, tidiga användare och vassa kontakter.",
        category: input.category,
        stage: input.stage,
        city: input.city.trim() || "Stockholm",
        website: input.website?.trim() || undefined,
        founded: monthLabel,
        teamSize: "1 grundare",
        bannerPreset: input.bannerPreset,
        logoGlyph: "monogram",
        logoUrl: input.logoUrl || undefined,
        verifiedRevenue: false,
        monthlyRevenueSek: input.monthlyRevenueSek,
        revenueLabel: input.revenueLabel.trim() || "Pre-revenue",
        revenueDelta: input.revenueDelta?.trim() || undefined,
        featured: false,
        founderIds: [{ userId: user.id, title: founderTitle }],
        metrics,
        revenueHistory:
          input.monthlyRevenueSek && input.monthlyRevenueSek > 0
            ? [
                {
                  month: monthLabel.split(" ")[0],
                  amount: input.monthlyRevenueSek,
                },
              ]
            : [],
        milestones,
        tags: input.tags,
        followerBaseCount: 0,
        followedByIds: [user.id],
        upvoteBaseCount: 0,
        upvotedByIds: [user.id],
        createdBy: user.id,
        createdAt: nowIso,
      };

      const launchPost: Post | null = input.shareLaunchPost
        ? {
            id: makeUuid(),
            authorId: user.id,
            content: `Lanserade precis projektsidan för ${newProject.name} på wired.in.\n\n${newProject.tagline}\n\nKika in profilen och lämna gärna feedback! #Lansering`,
            createdAt: nowIso,
            tags: ["Lansering", ...newProject.tags.slice(0, 2)],
            projectId: newProject.id,
            milestone:
              newProject.monthlyRevenueSek !== null &&
              newProject.monthlyRevenueSek > 0
                ? {
                    label: "Nytt projekt",
                    value: newProject.revenueLabel,
                    delta: newProject.revenueDelta,
                  }
                : undefined,
            likeBaseCount: 0,
            likedByIds: [],
            repostBaseCount: 0,
            repostedByIds: [],
            bookmarkedByIds: [],
            views: 0,
            replies: [],
          }
        : null;

      setState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
        posts: launchPost ? [launchPost, ...prev.posts] : prev.posts,
      }));
      showToast(`${newProject.name} är live!`);

      void dbCreateProject(newProject, user.id, founderTitle).then((res) => {
        if (res.error) {
          handleDbError(res.error);
          return;
        }
        if (launchPost) {
          void dbCreatePost(launchPost).then((pRes) =>
            handleDbError(pRes.error)
          );
        }
      });

      return newProject;
    },
    [requireAuth, state.projects, showToast, handleDbError]
  );

  const updateProject = useCallback(
    (projectId: string, input: UpdateProjectInput) => {
      const user = requireAuth("redigera projekt");
      if (!user) return;

      const existing = state.projects.find((p) => p.id === projectId);
      const nextName = input.name?.trim() || existing?.name || "";
      const nextCategory = input.category ?? existing?.category ?? "Övrigt";
      const nextCity = input.city?.trim() || existing?.city || "Stockholm";
      const nextTeamSize =
        input.teamSize?.trim() || existing?.teamSize || "1 grundare";
      const nextRevenueLabel =
        input.revenueLabel.trim() || existing?.revenueLabel || "Pre-revenue";
      const nextRevenueDelta = input.revenueDelta?.trim() || undefined;
      const nextBannerPreset =
        input.bannerPreset ?? existing?.bannerPreset ?? "grid";
      const nextBannerUrl =
        input.bannerUrl !== undefined
          ? input.bannerUrl || undefined
          : existing?.bannerUrl;
      const nextLogoUrl =
        input.logoUrl !== undefined
          ? input.logoUrl || undefined
          : existing?.logoUrl;

      const nextMetrics = existing
        ? existing.metrics.map((m) => {
            if (m.label === "Intäkt / Status") {
              return {
                ...m,
                value: nextRevenueLabel,
                delta: nextRevenueDelta,
              };
            }
            if (m.label === "Fas") {
              return { ...m, value: input.stage, sublabel: nextCategory };
            }
            if (m.label === "Stad") {
              return { ...m, value: nextCity };
            }
            if (m.label === "Startat") {
              return { ...m, sublabel: `Team: ${nextTeamSize}` };
            }
            return m;
          })
        : undefined;

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                name: nextName || p.name,
                tagline: input.tagline.trim(),
                description: input.description.trim(),
                businessModel: input.businessModel.trim(),
                lookingFor: input.lookingFor.trim(),
                category: nextCategory,
                stage: input.stage,
                city: nextCity,
                teamSize: nextTeamSize,
                website: input.website?.trim() || undefined,
                revenueLabel: nextRevenueLabel,
                revenueDelta: nextRevenueDelta,
                monthlyRevenueSek: input.monthlyRevenueSek,
                bannerPreset: nextBannerPreset,
                bannerUrl: nextBannerUrl,
                logoUrl: nextLogoUrl,
                metrics: nextMetrics ?? p.metrics,
              }
            : p
        ),
      }));
      showToast("Projektprofil uppdaterad");

      void dbUpdateProject(projectId, {
        ...input,
        name: nextName,
        category: nextCategory,
        city: nextCity,
        teamSize: nextTeamSize,
        revenueLabel: nextRevenueLabel,
        bannerPreset: nextBannerPreset,
        bannerUrl:
          input.bannerUrl !== undefined ? input.bannerUrl : existing?.bannerUrl ?? null,
        logoUrl:
          input.logoUrl !== undefined ? input.logoUrl : existing?.logoUrl ?? null,
        metrics: nextMetrics,
      }).then((res) => handleDbError(res.error));
    },
    [requireAuth, state.projects, showToast, handleDbError]
  );

  const toggleFollowProject = useCallback(
    (projectId: string) => {
      const user = requireAuth("följa projekt");
      if (!user) return;

      const target = state.projects.find((p) => p.id === projectId);
      if (!target) return;
      const shouldAdd = !target.followedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            followedByIds: shouldAdd
              ? [...p.followedByIds, user.id]
              : p.followedByIds.filter((id) => id !== user.id),
          };
        }),
      }));

      void dbToggleProjectRelation(
        "project_follows",
        projectId,
        user.id,
        shouldAdd
      ).then((res) => handleDbError(res.error));
    },
    [requireAuth, state.projects, handleDbError]
  );

  const toggleUpvoteProject = useCallback(
    (projectId: string) => {
      const user = requireAuth("stötta projekt");
      if (!user) return;

      const target = state.projects.find((p) => p.id === projectId);
      if (!target) return;
      const shouldAdd = !target.upvotedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            upvotedByIds: shouldAdd
              ? [...p.upvotedByIds, user.id]
              : p.upvotedByIds.filter((id) => id !== user.id),
          };
        }),
      }));

      void dbToggleProjectRelation(
        "project_upvotes",
        projectId,
        user.id,
        shouldAdd
      ).then((res) => {
        if (res.error) handleDbError(res.error);
        else if (shouldAdd) {
          for (const founder of target.founderIds) {
            if (founder.userId !== user.id) {
              void dbCreateNotification({
                recipientId: founder.userId,
                actorId: user.id,
                kind: "upvote",
                message: `${user.name} stöttade ${target.name}`,
                href: `/projekt/${target.slug}`,
              });
            }
          }
        }
      });
    },
    [requireAuth, state.projects, handleDbError]
  );

  const addMilestone = useCallback(
    (projectId: string, milestone: Omit<Milestone, "id">) => {
      const user = requireAuth("lägga till milstolpe");
      if (!user) return;
      const newMs: Milestone = { ...milestone, id: makeUuid() };

      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? { ...p, milestones: [newMs, ...p.milestones] }
            : p
        ),
      }));
      showToast("Milstolpe tillagd");

      void dbAddMilestone(projectId, newMs).then((res) =>
        handleDbError(res.error)
      );
    },
    [requireAuth, showToast, handleDbError]
  );

  const addProjectComment = useCallback(
    (projectId: string, content: string) => {
      const user = requireAuth("kommentera projekt");
      if (!user) return;
      const trimmed = content.trim();
      if (!trimmed) return;

      const target = state.projects.find((p) => p.id === projectId);
      const comment = {
        id: makeUuid(),
        projectId,
        authorId: user.id,
        content: trimmed,
        createdAt: new Date().toISOString(),
        likedByIds: [],
        likeBaseCount: 0,
      };

      setState((prev) => ({
        ...prev,
        projectComments: [comment, ...prev.projectComments],
      }));
      showToast("Kommentar publicerad");

      void dbAddProjectComment(comment).then((res) => {
        if (res.error) handleDbError(res.error);
        else if (target) {
          for (const founder of target.founderIds) {
            if (founder.userId !== user.id) {
              void dbCreateNotification({
                recipientId: founder.userId,
                actorId: user.id,
                kind: "comment",
                message: `${user.name} kommenterade på ${target.name}`,
                href: `/projekt/${target.slug}`,
              });
            }
          }
        }
      });
    },
    [requireAuth, state.projects, showToast, handleDbError]
  );

  const deleteProjectComment = useCallback(
    (commentId: string) => {
      const user = requireAuth("ta bort kommentar");
      if (!user) return;
      setState((prev) => ({
        ...prev,
        projectComments: prev.projectComments.filter((c) => c.id !== commentId),
      }));
      showToast("Kommentar borttagen");
      void dbDeleteProjectComment(commentId).then((res) =>
        handleDbError(res.error)
      );
    },
    [requireAuth, showToast, handleDbError]
  );

  const toggleLikeProjectComment = useCallback(
    (commentId: string) => {
      const user = requireAuth("gilla kommentar");
      if (!user) return;

      const target = state.projectComments.find((c) => c.id === commentId);
      if (!target) return;
      const shouldAdd = !target.likedByIds.includes(user.id);

      setState((prev) => ({
        ...prev,
        projectComments: prev.projectComments.map((c) => {
          if (c.id !== commentId) return c;
          return {
            ...c,
            likedByIds: shouldAdd
              ? [...c.likedByIds, user.id]
              : c.likedByIds.filter((id) => id !== user.id),
          };
        }),
      }));

      void dbToggleCommentLike(commentId, user.id, shouldAdd).then((res) =>
        handleDbError(res.error)
      );
    },
    [requireAuth, state.projectComments, handleDbError]
  );

  // --------------------------------------------------------------------------
  // Users
  // --------------------------------------------------------------------------

  const toggleFollowUser = useCallback(
    (targetUserId: string) => {
      const user = requireAuth("följa användare");
      if (!user || targetUserId === user.id) return;

      const shouldAdd = !user.followingUserIds.includes(targetUserId);

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== user.id) return u;
          return {
            ...u,
            followingUserIds: shouldAdd
              ? [...u.followingUserIds, targetUserId]
              : u.followingUserIds.filter((id) => id !== targetUserId),
          };
        }),
      }));

      void dbToggleUserFollow(user.id, targetUserId, shouldAdd).then((res) => {
        if (res.error) handleDbError(res.error);
        else if (shouldAdd) {
          void dbCreateNotification({
            recipientId: targetUserId,
            actorId: user.id,
            kind: "follow",
            message: `${user.name} började följa dig`,
            href: `/u/${user.handle}`,
          });
        }
      });
    },
    [requireAuth, handleDbError]
  );

  const updateCurrentUser = useCallback(
    async (input: UpdateUserInput) => {
      const user = requireAuth("uppdatera profil");
      if (!user) return;

      const cleanName = input.name.trim() || user.name;
      const cleanHandle = input.handle?.trim()
        ? slugify(input.handle.trim()).replace(/-/g, "") || user.handle
        : user.handle;

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === user.id
            ? {
                ...u,
                name: cleanName,
                handle: cleanHandle,
                headline: input.headline.trim(),
                bio: input.bio.trim(),
                city: input.city.trim() || u.city,
                website: input.website?.trim() || undefined,
                avatarUrl:
                  input.avatarUrl !== undefined ? input.avatarUrl : u.avatarUrl,
                role: input.role,
                ambitionTags: input.ambitionTags,
                onboarded:
                  input.onboarded !== undefined ? input.onboarded : u.onboarded,
              }
            : u
        ),
      }));

      const res = await dbUpdateProfile(user.id, {
        name: cleanName,
        handle: cleanHandle,
        headline: input.headline.trim(),
        bio: input.bio.trim(),
        city: input.city.trim() || user.city,
        website: input.website?.trim() || undefined,
        avatarUrl: input.avatarUrl,
        role: input.role,
        ambitionTags: input.ambitionTags,
        onboarded: input.onboarded,
      });

      if (res.error) {
        handleDbError(res.error);
        return;
      }
      showToast("Profil uppdaterad");
    },
    [requireAuth, showToast, handleDbError]
  );

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthEmail(null);
    await loadFromSupabase(null);
    showToast("Utloggad");
  }, [loadFromSupabase, showToast]);

  // --------------------------------------------------------------------------
  // Direct Messages & Pro Help
  // --------------------------------------------------------------------------

  const sendDirectMessage = useCallback(
    (recipientId: string, content: string) => {
      const user = requireAuth("skicka meddelanden");
      if (!user) return;
      const trimmed = content.trim();
      if (!trimmed || !recipientId || recipientId === user.id) return;

      const msg = {
        id: makeUuid(),
        senderId: user.id,
        recipientId,
        content: trimmed,
        createdAt: new Date().toISOString(),
        read: false,
      };

      setState((prev) => ({
        ...prev,
        directMessages: [...prev.directMessages, msg],
      }));

      void dbSendDirectMessage(msg).then((res) => handleDbError(res.error));
    },
    [requireAuth, handleDbError]
  );

  const markConversationRead = useCallback(
    (otherUserId: string) => {
      if (!currentUser) return;
      const hasUnread = state.directMessages.some(
        (m) =>
          m.senderId === otherUserId &&
          m.recipientId === currentUser.id &&
          !m.read
      );
      if (!hasUnread) return;

      setState((prev) => ({
        ...prev,
        directMessages: prev.directMessages.map((m) =>
          m.senderId === otherUserId && m.recipientId === currentUser.id
            ? { ...m, read: true }
            : m
        ),
      }));

      void dbMarkConversationRead(currentUser.id, otherUserId);
    },
    [currentUser, state.directMessages]
  );

  const submitProHelpRequest = useCallback(
    (topic: string, message: string) => {
      const cleanTopic = topic.trim() || "Tillväxt & Ads";
      const cleanMessage =
        message.trim() || `Snabbförfrågan inom ${cleanTopic}`;
      const nowIso = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        proHelpRequests: [
          {
            id: makeUuid(),
            userId: currentUser?.id,
            topic: cleanTopic,
            message: cleanMessage,
            status: "ny",
            createdAt: nowIso,
          },
          ...prev.proHelpRequests,
        ],
      }));

      void fetch("/api/pro-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: cleanTopic, message: cleanMessage }),
      })
        .then(async (res) => {
          if (!res.ok) {
            showToast("Kunde inte skicka förfrågan — försök igen.");
          } else {
            showToast("Förfrågan skickad — vi matchar dig med rätt proffs!");
          }
        })
        .catch(() => {
          showToast("Kunde inte skicka förfrågan — försök igen.");
        });
    },
    [currentUser, showToast]
  );

  const updateProHelpStatus = useCallback(
    (id: string, status: ProHelpStatus) => {
      setState((prev) => ({
        ...prev,
        proHelpRequests: prev.proHelpRequests.map((req) =>
          req.id === id ? { ...req, status } : req
        ),
      }));

      void fetch("/api/pro-help", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      }).then((res) => {
        if (!res.ok) {
          showToast("Kunde inte uppdatera status.");
          return;
        }
        showToast(`Status uppdaterad till ${status}`);
      });
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    const user = requireAuth("markera notiser");
    if (!user) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast("Alla notiser markerade som lästa");
    void dbMarkAllNotificationsRead(user.id).then((res) =>
      handleDbError(res.error)
    );
  }, [requireAuth, showToast, handleDbError]);

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      currentUser,
      isLoading,
      unreadNotificationsCount,
      unreadMessagesCount,
      isSupabaseMode,
      authEmail,
      isAuthenticated: Boolean(authEmail),
      signOut,
      refreshData,
      getUserById,
      getUserByHandle,
      getProjectById,
      getProjectBySlug,
      createPost,
      deletePost,
      toggleLikePost,
      toggleRepost,
      toggleBookmarkPost,
      addPostReply,
      deletePostReply,
      createProject,
      updateProject,
      toggleFollowProject,
      toggleUpvoteProject,
      addMilestone,
      addProjectComment,
      deleteProjectComment,
      toggleLikeProjectComment,
      toggleFollowUser,
      updateCurrentUser,
      sendDirectMessage,
      markConversationRead,
      submitProHelpRequest,
      updateProHelpStatus,
      markAllNotificationsRead,
      isComposerOpen,
      composerDefaultProjectId,
      openComposer,
      closeComposer,
      isCommandOpen,
      setCommandOpen,
      activeNewsId,
      setActiveNewsId,
      isAuthModalOpen,
      setAuthModalOpen,
      toastMessage,
      showToast,
    }),
    [
      state,
      currentUser,
      isLoading,
      unreadNotificationsCount,
      unreadMessagesCount,
      isSupabaseMode,
      authEmail,
      signOut,
      refreshData,
      getUserById,
      getUserByHandle,
      getProjectById,
      getProjectBySlug,
      createPost,
      deletePost,
      toggleLikePost,
      toggleRepost,
      toggleBookmarkPost,
      addPostReply,
      deletePostReply,
      createProject,
      updateProject,
      toggleFollowProject,
      toggleUpvoteProject,
      addMilestone,
      addProjectComment,
      deleteProjectComment,
      toggleLikeProjectComment,
      toggleFollowUser,
      updateCurrentUser,
      sendDirectMessage,
      markConversationRead,
      submitProHelpRequest,
      updateProHelpStatus,
      markAllNotificationsRead,
      isComposerOpen,
      composerDefaultProjectId,
      openComposer,
      closeComposer,
      isCommandOpen,
      activeNewsId,
      isAuthModalOpen,
      toastMessage,
      showToast,
    ]
  );

  return (
    <PlatformContext.Provider value={value}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
