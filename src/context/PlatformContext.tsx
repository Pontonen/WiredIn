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
import { SEED_STATE } from "@/data/seed";
import { slugify } from "@/lib/format";
import { localRepository } from "@/lib/repository";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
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
  tagline: string;
  description: string;
  businessModel: string;
  lookingFor: string;
  stage: ProjectStage;
  website?: string;
  revenueLabel: string;
  revenueDelta?: string;
  monthlyRevenueSek: number | null;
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
}

interface PlatformContextValue {
  state: PlatformState;
  currentUser: User;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
  isSupabaseMode: boolean;
  authEmail: string | null;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  getUserById: (id: string) => User | undefined;
  getUserByHandle: (handle: string) => User | undefined;
  getProjectById: (id: string) => Project | undefined;
  getProjectBySlug: (slug: string) => Project | undefined;

  // Posts
  createPost: (input: CreatePostInput) => Post;
  deletePost: (postId: string) => void;
  toggleLikePost: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  addPostReply: (postId: string, content: string) => void;
  deletePostReply: (postId: string, replyId: string) => void;

  // Projects
  createProject: (input: CreateProjectInput) => Project;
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
  updateCurrentUser: (input: UpdateUserInput) => void;
  switchUser: (userId: string) => void;

  // Direct Messages & Pro Help
  sendDirectMessage: (recipientId: string, content: string) => void;
  markConversationRead: (otherUserId: string) => void;
  submitProHelpRequest: (topic: string, message: string) => void;
  updateProHelpStatus: (id: string, status: ProHelpStatus) => void;

  // Notifications & System
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;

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

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(SEED_STATE);
  const hydratedRef = useRef(false);

  const [isComposerOpen, setComposerOpen] = useState(false);
  const [composerDefaultProjectId, setComposerDefaultProjectId] = useState<
    string | undefined
  >(undefined);
  const [isCommandOpen, setCommandOpen] = useState(false);
  const [activeNewsId, setActiveNewsId] = useState<string | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const isSupabaseMode = isSupabaseConfigured();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loaded = localRepository.load();
    setState(loaded);
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    localRepository.save(state);
  }, [state]);

  useEffect(() => {
    if (!isSupabaseMode) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const syncAuthUser = async (
      authUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null
    ) => {
      if (!authUser) {
        setAuthEmail(null);
        return;
      }

      setAuthEmail(authUser.email ?? null);

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      const fallbackName =
        (profile?.name as string | undefined) ||
        (authUser.user_metadata?.full_name as string | undefined) ||
        (authUser.user_metadata?.name as string | undefined) ||
        authUser.email?.split("@")[0] ||
        "Ny byggare";

      const fallbackHandle =
        (profile?.handle as string | undefined) ||
        slugify(fallbackName).replace(/-/g, "") ||
        `byggare_${authUser.id.slice(0, 5)}`;

      const syncedUser: User = {
        id: authUser.id,
        handle: fallbackHandle,
        name: fallbackName,
        role: ((profile?.role as User["role"]) || "Bygger") as User["role"],
        headline: (profile?.headline as string | undefined) || "Ny medlem på wired.in",
        bio: (profile?.bio as string | undefined) || "",
        city: (profile?.city as string | undefined) || "Stockholm",
        website: (profile?.website as string | undefined) || undefined,
        avatarTone:
          (profile?.avatar_tone as string | undefined) ||
          "from-zinc-700 to-zinc-900",
        avatarUrl:
          (profile?.avatar_url as string | undefined) ||
          (authUser.user_metadata?.avatar_url as string | undefined) ||
          undefined,
        verified: Boolean(profile?.verified),
        joinedAt: "Dec 2026",
        followingUserIds: [],
        followerBaseCount: 0,
        ambitionTags: Array.isArray(profile?.ambition_tags)
          ? (profile.ambition_tags as string[])
          : ["SaaS", "Tillväxt"],
      };

      setState((prev) => {
        const exists = prev.users.some((u) => u.id === syncedUser.id);
        return {
          ...prev,
          currentUserId: syncedUser.id,
          users: exists
            ? prev.users.map((u) =>
                u.id === syncedUser.id ? { ...u, ...syncedUser } : u
              )
            : [syncedUser, ...prev.users],
        };
      });
    };

    void supabase.auth
      .getUser()
      .then((res: { data: { user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null } }) => {
        void syncAuthUser(res.data.user);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event: string, session: { user: { id: string; email?: string; user_metadata?: Record<string, unknown> } } | null) => {
        void syncAuthUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [isSupabaseMode]);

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

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const openComposer = useCallback((defaultProjectId?: string) => {
    setComposerDefaultProjectId(defaultProjectId);
    setComposerOpen(true);
  }, []);

  const closeComposer = useCallback(() => {
    setComposerOpen(false);
    setComposerDefaultProjectId(undefined);
  }, []);

  const currentUser = useMemo(() => {
    return (
      state.users.find((u) => u.id === state.currentUserId) ?? state.users[0]
    );
  }, [state.users, state.currentUserId]);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const unreadMessagesCount = useMemo(
    () =>
      state.directMessages.filter(
        (m) => m.recipientId === currentUser.id && !m.read
      ).length,
    [state.directMessages, currentUser.id]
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

  const createPost = useCallback(
    (input: CreatePostInput): Post => {
      const newPost: Post = {
        id: makeId("post"),
        authorId: state.currentUserId,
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
        views: 1,
        replies: [],
      };
      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
      }));
      showToast("Inlägg publicerat");
      return newPost;
    },
    [state.currentUserId, showToast]
  );

  const deletePost = useCallback(
    (postId: string) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== postId),
      }));
      showToast("Inlägg raderat");
    },
    [showToast]
  );

  const toggleLikePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const exists = post.likedByIds.includes(prev.currentUserId);
        return {
          ...post,
          likedByIds: exists
            ? post.likedByIds.filter((id) => id !== prev.currentUserId)
            : [...post.likedByIds, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const toggleRepost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const exists = post.repostedByIds.includes(prev.currentUserId);
        return {
          ...post,
          repostedByIds: exists
            ? post.repostedByIds.filter((id) => id !== prev.currentUserId)
            : [...post.repostedByIds, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const toggleBookmarkPost = useCallback(
    (postId: string) => {
      setState((prev) => {
        let added = false;
        const posts = prev.posts.map((post) => {
          if (post.id !== postId) return post;
          const exists = post.bookmarkedByIds.includes(prev.currentUserId);
          added = !exists;
          return {
            ...post,
            bookmarkedByIds: exists
              ? post.bookmarkedByIds.filter((id) => id !== prev.currentUserId)
              : [...post.bookmarkedByIds, prev.currentUserId],
          };
        });
        showToast(added ? "Sparat i dina bokmärken" : "Borttaget från sparade");
        return { ...prev, posts };
      });
    },
    [showToast]
  );

  const addPostReply = useCallback(
    (postId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((post) =>
          post.id === postId
            ? {
                ...post,
                replies: [
                  ...post.replies,
                  {
                    id: makeId("rep"),
                    postId,
                    authorId: prev.currentUserId,
                    content: trimmed,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : post
        ),
      }));
      showToast("Svar skickat");
    },
    [showToast]
  );

  const deletePostReply = useCallback((postId: string, replyId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              replies: post.replies.filter((r) => r.id !== replyId),
            }
          : post
      ),
    }));
  }, []);

  const createProject = useCallback(
    (input: CreateProjectInput): Project => {
      const baseSlug = slugify(input.name);
      const existingSlugs = new Set(
        state.projects.map((p) => p.slug.toLowerCase())
      );
      let finalSlug = baseSlug;
      let counter = 2;
      while (existingSlugs.has(finalSlug)) {
        finalSlug = `${baseSlug}-${counter}`;
        counter += 1;
      }

      const nowIso = new Date().toISOString();
      const milestones: Milestone[] = input.firstMilestoneTitle?.trim()
        ? [
            {
              id: makeId("ms"),
              title: input.firstMilestoneTitle.trim(),
              date: "Dec 2026",
              description:
                input.firstMilestoneDescription?.trim() ||
                "Första publicerade milstolpen på wired.in.",
              metricBadge: input.revenueLabel || input.stage,
              kind: "launch",
            },
          ]
        : [
            {
              id: makeId("ms"),
              title: "Projektprofil lanserad på wired.in",
              date: "Dec 2026",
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
          label: "Bas",
          value: input.city.trim() || "Sverige",
          sublabel: "Team: 1 grundare",
        },
        {
          label: "Milstolpar",
          value: String(milestones.length),
          sublabel: "Verifierad logg",
        },
      ];

      const newProject: Project = {
        id: makeId("proj"),
        slug: finalSlug,
        name: input.name.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        businessModel:
          input.businessModel.trim() || "Under utveckling / definieras.",
        lookingFor:
          input.lookingFor.trim() || "Feedback, tidiga användare och vassa kontakter.",
        category: input.category,
        stage: input.stage,
        city: input.city.trim() || "Stockholm",
        website: input.website?.trim() || undefined,
        founded: "Dec 2026",
        teamSize: "1 grundare",
        bannerPreset: input.bannerPreset,
        logoGlyph: "monogram",
        logoUrl: input.logoUrl || undefined,
        verifiedRevenue: false,
        monthlyRevenueSek: input.monthlyRevenueSek,
        revenueLabel: input.revenueLabel.trim() || "Pre-revenue",
        revenueDelta: input.revenueDelta?.trim() || undefined,
        featured: false,
        founderIds: [
          {
            userId: state.currentUserId,
            title: input.founderTitle.trim() || "Grundare",
          },
        ],
        metrics,
        revenueHistory:
          input.monthlyRevenueSek && input.monthlyRevenueSek > 0
            ? [
                {
                  month: "Okt",
                  amount: Math.round(input.monthlyRevenueSek * 0.55),
                },
                {
                  month: "Nov",
                  amount: Math.round(input.monthlyRevenueSek * 0.78),
                },
                { month: "Dec", amount: input.monthlyRevenueSek },
              ]
            : [],
        milestones,
        tags: input.tags,
        followerBaseCount: 1,
        followedByIds: [state.currentUserId],
        upvoteBaseCount: 1,
        upvotedByIds: [state.currentUserId],
        createdAt: nowIso,
      };

      setState((prev) => {
        const posts = input.shareLaunchPost
          ? [
              {
                id: makeId("post"),
                authorId: prev.currentUserId,
                content: `Lanserade precis projektsidan för ${newProject.name} på wired.in.\n\n${newProject.tagline}\n\nKika in profilen och lämna gärna feedback! #Lansering`,
                createdAt: nowIso,
                tags: ["Lansering", ...newProject.tags.slice(0, 2)],
                projectId: newProject.id,
                milestone: newProject.revenueLabel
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
                views: 1,
                replies: [],
              },
              ...prev.posts,
            ]
          : prev.posts;

        return {
          ...prev,
          projects: [newProject, ...prev.projects],
          posts,
        };
      });

      showToast(`${newProject.name} är live!`);
      return newProject;
    },
    [state.projects, state.currentUserId, showToast]
  );

  const updateProject = useCallback(
    (projectId: string, input: UpdateProjectInput) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextMetrics = p.metrics.map((m, idx) => {
            if (idx === 0) {
              return {
                ...m,
                value: input.revenueLabel || m.value,
                delta: input.revenueDelta ?? m.delta,
              };
            }
            return m;
          });
          return {
            ...p,
            tagline: input.tagline.trim(),
            description: input.description.trim(),
            businessModel: input.businessModel.trim(),
            lookingFor: input.lookingFor.trim(),
            stage: input.stage,
            website: input.website?.trim() || undefined,
            revenueLabel: input.revenueLabel.trim() || p.revenueLabel,
            revenueDelta: input.revenueDelta?.trim() || undefined,
            monthlyRevenueSek: input.monthlyRevenueSek,
            metrics: nextMetrics,
          };
        }),
      }));
      showToast("Projektprofil uppdaterad");
    },
    [showToast]
  );

  const toggleFollowProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const exists = p.followedByIds.includes(prev.currentUserId);
        return {
          ...p,
          followedByIds: exists
            ? p.followedByIds.filter((id) => id !== prev.currentUserId)
            : [...p.followedByIds, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const toggleUpvoteProject = useCallback((projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const exists = p.upvotedByIds.includes(prev.currentUserId);
        return {
          ...p,
          upvotedByIds: exists
            ? p.upvotedByIds.filter((id) => id !== prev.currentUserId)
            : [...p.upvotedByIds, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const addMilestone = useCallback(
    (projectId: string, milestone: Omit<Milestone, "id">) => {
      const next: Milestone = {
        ...milestone,
        id: makeId("ms"),
      };
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? { ...p, milestones: [next, ...p.milestones] }
            : p
        ),
      }));
      showToast("Milstolpe tillagd");
    },
    [showToast]
  );

  const addProjectComment = useCallback(
    (projectId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        projectComments: [
          {
            id: makeId("pc"),
            projectId,
            authorId: prev.currentUserId,
            content: trimmed,
            createdAt: new Date().toISOString(),
            likedByIds: [],
            likeBaseCount: 0,
          },
          ...prev.projectComments,
        ],
      }));
      showToast("Kommentar publicerad");
    },
    [showToast]
  );

  const deleteProjectComment = useCallback(
    (commentId: string) => {
      setState((prev) => ({
        ...prev,
        projectComments: prev.projectComments.filter((c) => c.id !== commentId),
      }));
      showToast("Kommentar borttagen");
    },
    [showToast]
  );

  const toggleLikeProjectComment = useCallback((commentId: string) => {
    setState((prev) => ({
      ...prev,
      projectComments: prev.projectComments.map((c) => {
        if (c.id !== commentId) return c;
        const exists = c.likedByIds.includes(prev.currentUserId);
        return {
          ...c,
          likedByIds: exists
            ? c.likedByIds.filter((id) => id !== prev.currentUserId)
            : [...c.likedByIds, prev.currentUserId],
        };
      }),
    }));
  }, []);

  const toggleFollowUser = useCallback((targetUserId: string) => {
    setState((prev) => {
      if (targetUserId === prev.currentUserId) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== prev.currentUserId) return u;
          const exists = u.followingUserIds.includes(targetUserId);
          return {
            ...u,
            followingUserIds: exists
              ? u.followingUserIds.filter((id) => id !== targetUserId)
              : [...u.followingUserIds, targetUserId],
          };
        }),
      };
    });
  }, []);

  const updateCurrentUser = useCallback(
    (input: UpdateUserInput) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === prev.currentUserId
            ? {
                ...u,
                name: input.name.trim() || u.name,
                handle: input.handle?.trim()
                  ? slugify(input.handle.trim()).replace(/-/g, "") || u.handle
                  : u.handle,
                headline: input.headline.trim(),
                bio: input.bio.trim(),
                city: input.city.trim() || u.city,
                website: input.website?.trim() || undefined,
                avatarUrl:
                  input.avatarUrl !== undefined ? input.avatarUrl : u.avatarUrl,
                role: input.role,
                ambitionTags: input.ambitionTags,
              }
            : u
        ),
      }));
      showToast("Profil uppdaterad");
    },
    [showToast]
  );

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthEmail(null);
    setState((prev) => ({
      ...prev,
      currentUserId: SEED_STATE.currentUserId,
    }));
    showToast("Utloggad");
  }, [showToast]);

  const sendDirectMessage = useCallback(
    (recipientId: string, content: string) => {
      const trimmed = content.trim();
      if (!trimmed || !recipientId || recipientId === state.currentUserId) return;

      const msgId = makeId("dm");
      const nowIso = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        directMessages: [
          ...prev.directMessages,
          {
            id: msgId,
            senderId: prev.currentUserId,
            recipientId,
            content: trimmed,
            createdAt: nowIso,
            read: false,
          },
        ],
      }));

      if (isSupabaseMode) {
        void fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipientId, content: trimmed }),
        }).catch(() => {});
      }
    },
    [state.currentUserId, isSupabaseMode]
  );

  const markConversationRead = useCallback((otherUserId: string) => {
    setState((prev) => {
      const hasUnread = prev.directMessages.some(
        (m) =>
          m.senderId === otherUserId &&
          m.recipientId === prev.currentUserId &&
          !m.read
      );
      if (!hasUnread) return prev;
      return {
        ...prev,
        directMessages: prev.directMessages.map((m) =>
          m.senderId === otherUserId && m.recipientId === prev.currentUserId
            ? { ...m, read: true }
            : m
        ),
      };
    });
  }, []);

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
            id: makeId("pro"),
            userId: prev.currentUserId,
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
      }).catch(() => {});

      showToast("Förfrågan skickad — vi matchar dig med rätt proffs!");
    },
    [showToast]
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
      }).catch(() => {});

      showToast(`Status uppdaterad till ${status}`);
    },
    [showToast]
  );

  const switchUser = useCallback(
    (userId: string) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        currentUserId: userId,
      }));
      showToast(`Aktiv profil: ${target.name}`);
    },
    [state.users, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast("Alla notiser markerade som lästa");
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    const fresh = localRepository.reset();
    setState(fresh);
    showToast("Demodata återställd");
  }, [showToast]);

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      currentUser,
      unreadNotificationsCount,
      unreadMessagesCount,
      isSupabaseMode,
      authEmail,
      isAuthenticated: Boolean(authEmail),
      signOut,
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
      switchUser,
      sendDirectMessage,
      markConversationRead,
      submitProHelpRequest,
      updateProHelpStatus,
      markAllNotificationsRead,
      resetDemoData,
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
      unreadNotificationsCount,
      unreadMessagesCount,
      isSupabaseMode,
      authEmail,
      signOut,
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
      switchUser,
      sendDirectMessage,
      markConversationRead,
      submitProHelpRequest,
      updateProHelpStatus,
      markAllNotificationsRead,
      resetDemoData,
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
