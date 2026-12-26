"use client";

import { EMPTY_STATE } from "@/lib/emptyState";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  BannerPreset,
  DirectMessage,
  Milestone,
  NotificationItem,
  PlatformState,
  Post,
  PostMilestone,
  PostReply,
  ProHelpRequest,
  ProHelpStatus,
  Project,
  ProjectCategory,
  ProjectComment,
  ProjectMetric,
  ProjectStage,
  RevenuePoint,
  User,
  UserRole,
} from "@/types/domain";

type DbResult = { error?: string };

interface ProfileRow {
  id: string;
  handle: string;
  name: string;
  role: string;
  headline: string;
  bio: string;
  city: string;
  website: string | null;
  avatar_tone: string;
  avatar_url: string | null;
  verified: boolean;
  is_admin: boolean;
  ambition_tags: string[] | null;
  onboarded: boolean;
  created_at: string;
}

interface UserFollowRow {
  follower_id: string;
  following_id: string;
}

interface ProjectRow {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  business_model: string;
  looking_for: string;
  category: string;
  stage: string;
  city: string;
  website: string | null;
  founded: string;
  team_size: string;
  banner_preset: string;
  logo_glyph: string;
  logo_url: string | null;
  banner_url: string | null;
  verified_revenue: boolean;
  monthly_revenue_sek: number | null;
  revenue_label: string;
  revenue_delta: string | null;
  featured: boolean;
  metrics: unknown;
  revenue_history: unknown;
  tags: string[] | null;
  created_by: string | null;
  created_at: string;
}

interface ProjectFounderRow {
  project_id: string;
  user_id: string;
  title: string;
}

interface ProjectMilestoneRow {
  id: string;
  project_id: string;
  title: string;
  date: string;
  description: string;
  metric_badge: string | null;
  kind: string;
  created_at: string;
}

interface ProjectUserRow {
  project_id: string;
  user_id: string;
}

interface ProjectCommentRow {
  id: string;
  project_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

interface CommentLikeRow {
  comment_id: string;
  user_id: string;
}

interface PostRow {
  id: string;
  author_id: string;
  content: string;
  tags: string[] | null;
  project_id: string | null;
  milestone: unknown;
  views: number;
  created_at: string;
}

interface PostUserRow {
  post_id: string;
  user_id: string;
}

interface PostReplyRow {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
}

interface NotificationRow {
  id: string;
  user_id: string;
  kind: string;
  actor_id: string | null;
  message: string;
  href: string;
  read: boolean;
  created_at: string;
}

interface DirectMessageRow {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

interface ProHelpRow {
  id: string;
  user_id: string | null;
  topic: string;
  message: string;
  status: string;
  created_at: string;
}

export function makeUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function parseJsonArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function parseMilestone(val: unknown): PostMilestone | undefined {
  if (!val || typeof val !== "object") return undefined;
  const obj = val as Record<string, unknown>;
  if (typeof obj.label !== "string" || typeof obj.value !== "string") {
    return undefined;
  }
  return {
    label: obj.label,
    value: obj.value,
    delta: typeof obj.delta === "string" ? obj.delta : undefined,
  };
}

export async function fetchPlatformData(
  authUserId: string | null
): Promise<PlatformState> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return EMPTY_STATE;
  }

  const [
    profilesRes,
    userFollowsRes,
    projectsRes,
    projectFoundersRes,
    projectMilestonesRes,
    projectFollowsRes,
    projectUpvotesRes,
    projectCommentsRes,
    commentLikesRes,
    postsRes,
    postLikesRes,
    postRepostsRes,
    postBookmarksRes,
    postRepliesRes,
    notificationsRes,
    directMessagesRes,
    proHelpRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("user_follows").select("follower_id, following_id"),
    supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("project_founders").select("project_id, user_id, title"),
    supabase
      .from("project_milestones")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("project_follows").select("project_id, user_id"),
    supabase.from("project_upvotes").select("project_id, user_id"),
    supabase
      .from("project_comments")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("project_comment_likes").select("comment_id, user_id"),
    supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("post_likes").select("post_id, user_id"),
    supabase.from("post_reposts").select("post_id, user_id"),
    authUserId
      ? supabase
          .from("post_bookmarks")
          .select("post_id, user_id")
          .eq("user_id", authUserId)
      : Promise.resolve({ data: [] as PostUserRow[], error: null }),
    supabase
      .from("post_replies")
      .select("*")
      .order("created_at", { ascending: true }),
    authUserId
      ? supabase
          .from("notifications")
          .select("*")
          .eq("user_id", authUserId)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as NotificationRow[], error: null }),
    authUserId
      ? supabase
          .from("direct_messages")
          .select("*")
          .or(`sender_id.eq.${authUserId},recipient_id.eq.${authUserId}`)
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [] as DirectMessageRow[], error: null }),
    authUserId
      ? supabase
          .from("pro_help_requests")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as ProHelpRow[], error: null }),
  ]);

  // Group follow relations by follower
  const followingByUser = new Map<string, string[]>();
  for (const row of (userFollowsRes.data ?? []) as UserFollowRow[]) {
    const list = followingByUser.get(row.follower_id) ?? [];
    list.push(row.following_id);
    followingByUser.set(row.follower_id, list);
  }

  const users: User[] = ((profilesRes.data ?? []) as ProfileRow[]).map((p) => ({
    id: p.id,
    handle: p.handle,
    name: p.name,
    role: (p.role || "Bygger") as UserRole,
    headline: p.headline || "",
    bio: p.bio || "",
    city: p.city || "Stockholm",
    website: p.website || undefined,
    avatarTone: p.avatar_tone || "from-zinc-700 to-zinc-900",
    avatarUrl: p.avatar_url || undefined,
    verified: Boolean(p.verified),
    isAdmin: Boolean(p.is_admin),
    onboarded: Boolean(p.onboarded),
    joinedAt: p.created_at,
    followingUserIds: followingByUser.get(p.id) ?? [],
    followerBaseCount: 0,
    ambitionTags: Array.isArray(p.ambition_tags) ? p.ambition_tags : [],
  }));

  // Group project child collections
  const foundersByProject = new Map<string, { userId: string; title: string }[]>();
  for (const row of (projectFoundersRes.data ?? []) as ProjectFounderRow[]) {
    const list = foundersByProject.get(row.project_id) ?? [];
    list.push({ userId: row.user_id, title: row.title });
    foundersByProject.set(row.project_id, list);
  }

  const milestonesByProject = new Map<string, Milestone[]>();
  for (const row of (projectMilestonesRes.data ?? []) as ProjectMilestoneRow[]) {
    const list = milestonesByProject.get(row.project_id) ?? [];
    list.push({
      id: row.id,
      title: row.title,
      date: row.date,
      description: row.description,
      metricBadge: row.metric_badge || undefined,
      kind: (row.kind || "launch") as Milestone["kind"],
    });
    milestonesByProject.set(row.project_id, list);
  }

  const followsByProject = new Map<string, string[]>();
  for (const row of (projectFollowsRes.data ?? []) as ProjectUserRow[]) {
    const list = followsByProject.get(row.project_id) ?? [];
    list.push(row.user_id);
    followsByProject.set(row.project_id, list);
  }

  const upvotesByProject = new Map<string, string[]>();
  for (const row of (projectUpvotesRes.data ?? []) as ProjectUserRow[]) {
    const list = upvotesByProject.get(row.project_id) ?? [];
    list.push(row.user_id);
    upvotesByProject.set(row.project_id, list);
  }

  const projects: Project[] = ((projectsRes.data ?? []) as ProjectRow[]).map(
    (p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      businessModel: p.business_model || "",
      lookingFor: p.looking_for || "",
      category: (p.category || "Övrigt") as ProjectCategory,
      stage: (p.stage || "Bygger") as ProjectStage,
      city: p.city || "Stockholm",
      website: p.website || undefined,
      founded: p.founded || "2026",
      teamSize: p.team_size || "1 person",
      bannerPreset: (p.banner_preset || "grid") as BannerPreset,
      logoGlyph: p.logo_glyph || "monogram",
      logoUrl: p.logo_url || undefined,
      bannerUrl: p.banner_url || undefined,
      verifiedRevenue: Boolean(p.verified_revenue),
      monthlyRevenueSek:
        typeof p.monthly_revenue_sek === "number"
          ? p.monthly_revenue_sek
          : null,
      revenueLabel: p.revenue_label || "Pre-revenue",
      revenueDelta: p.revenue_delta || undefined,
      featured: Boolean(p.featured),
      founderIds: foundersByProject.get(p.id) ?? [],
      metrics: parseJsonArray<ProjectMetric>(p.metrics),
      revenueHistory: parseJsonArray<RevenuePoint>(p.revenue_history),
      milestones: milestonesByProject.get(p.id) ?? [],
      tags: Array.isArray(p.tags) ? p.tags : [],
      followerBaseCount: 0,
      followedByIds: followsByProject.get(p.id) ?? [],
      upvoteBaseCount: 0,
      upvotedByIds: upvotesByProject.get(p.id) ?? [],
      createdBy: p.created_by || undefined,
      createdAt: p.created_at,
    })
  );

  // Comments
  const likesByComment = new Map<string, string[]>();
  for (const row of (commentLikesRes.data ?? []) as CommentLikeRow[]) {
    const list = likesByComment.get(row.comment_id) ?? [];
    list.push(row.user_id);
    likesByComment.set(row.comment_id, list);
  }

  const projectComments: ProjectComment[] = (
    (projectCommentsRes.data ?? []) as ProjectCommentRow[]
  ).map((c) => ({
    id: c.id,
    projectId: c.project_id,
    authorId: c.author_id,
    content: c.content,
    createdAt: c.created_at,
    likedByIds: likesByComment.get(c.id) ?? [],
    likeBaseCount: 0,
  }));

  // Posts
  const likesByPost = new Map<string, string[]>();
  for (const row of (postLikesRes.data ?? []) as PostUserRow[]) {
    const list = likesByPost.get(row.post_id) ?? [];
    list.push(row.user_id);
    likesByPost.set(row.post_id, list);
  }

  const repostsByPost = new Map<string, string[]>();
  for (const row of (postRepostsRes.data ?? []) as PostUserRow[]) {
    const list = repostsByPost.get(row.post_id) ?? [];
    list.push(row.user_id);
    repostsByPost.set(row.post_id, list);
  }

  const bookmarksByPost = new Map<string, string[]>();
  for (const row of (postBookmarksRes.data ?? []) as PostUserRow[]) {
    const list = bookmarksByPost.get(row.post_id) ?? [];
    list.push(row.user_id);
    bookmarksByPost.set(row.post_id, list);
  }

  const repliesByPost = new Map<string, PostReply[]>();
  for (const row of (postRepliesRes.data ?? []) as PostReplyRow[]) {
    const list = repliesByPost.get(row.post_id) ?? [];
    list.push({
      id: row.id,
      postId: row.post_id,
      authorId: row.author_id,
      content: row.content,
      createdAt: row.created_at,
    });
    repliesByPost.set(row.post_id, list);
  }

  const posts: Post[] = ((postsRes.data ?? []) as PostRow[]).map((p) => ({
    id: p.id,
    authorId: p.author_id,
    content: p.content,
    createdAt: p.created_at,
    tags: Array.isArray(p.tags) ? p.tags : [],
    projectId: p.project_id || undefined,
    milestone: parseMilestone(p.milestone),
    likeBaseCount: 0,
    likedByIds: likesByPost.get(p.id) ?? [],
    repostBaseCount: 0,
    repostedByIds: repostsByPost.get(p.id) ?? [],
    bookmarkedByIds: bookmarksByPost.get(p.id) ?? [],
    views: p.views ?? 0,
    replies: repliesByPost.get(p.id) ?? [],
  }));

  const notifications: NotificationItem[] = (
    (notificationsRes.data ?? []) as NotificationRow[]
  ).map((n) => ({
    id: n.id,
    kind: (n.kind || "system") as NotificationItem["kind"],
    actorId: n.actor_id || undefined,
    message: n.message,
    href: n.href,
    createdAt: n.created_at,
    read: Boolean(n.read),
  }));

  const directMessages: DirectMessage[] = (
    (directMessagesRes.data ?? []) as DirectMessageRow[]
  ).map((m) => ({
    id: m.id,
    senderId: m.sender_id,
    recipientId: m.recipient_id,
    content: m.content,
    createdAt: m.created_at,
    read: Boolean(m.read),
  }));

  const proHelpRequests: ProHelpRequest[] = (
    (proHelpRes.data ?? []) as ProHelpRow[]
  ).map((r) => ({
    id: r.id,
    userId: r.user_id || undefined,
    topic: r.topic,
    message: r.message,
    status: (r.status || "ny") as ProHelpStatus,
    createdAt: r.created_at,
  }));

  return {
    version: 2,
    currentUserId: authUserId,
    users,
    projects,
    posts,
    projectComments,
    news: [],
    notifications,
    directMessages,
    proHelpRequests,
  };
}

// ----------------------------------------------------------------------------
// Posts Mutations
// ----------------------------------------------------------------------------

export async function dbCreatePost(post: Post): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("posts").insert({
    id: post.id,
    author_id: post.authorId,
    content: post.content,
    tags: post.tags,
    project_id: post.projectId ?? null,
    milestone: post.milestone ?? null,
    views: 0,
    created_at: post.createdAt,
  });
  return error ? { error: error.message } : {};
}

export async function dbDeletePost(postId: string): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("posts").delete().eq("id", postId);
  return error ? { error: error.message } : {};
}

export async function dbTogglePostRelation(
  table: "post_likes" | "post_reposts" | "post_bookmarks",
  postId: string,
  userId: string,
  shouldAdd: boolean
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = shouldAdd
    ? await supabase.from(table).insert({ post_id: postId, user_id: userId })
    : await supabase
        .from(table)
        .delete()
        .eq("post_id", postId)
        .eq("user_id", userId);
  return error ? { error: error.message } : {};
}

export async function dbAddPostReply(reply: PostReply): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("post_replies").insert({
    id: reply.id,
    post_id: reply.postId,
    author_id: reply.authorId,
    content: reply.content,
    created_at: reply.createdAt,
  });
  return error ? { error: error.message } : {};
}

export async function dbDeletePostReply(replyId: string): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase
    .from("post_replies")
    .delete()
    .eq("id", replyId);
  return error ? { error: error.message } : {};
}

// ----------------------------------------------------------------------------
// Projects Mutations
// ----------------------------------------------------------------------------

export async function dbCreateProject(
  project: Project,
  creatorId: string,
  founderTitle: string
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};

  const { error: projError } = await supabase.from("projects").insert({
    id: project.id,
    slug: project.slug,
    name: project.name,
    tagline: project.tagline,
    description: project.description,
    business_model: project.businessModel,
    looking_for: project.lookingFor,
    category: project.category,
    stage: project.stage,
    city: project.city,
    website: project.website ?? null,
    founded: project.founded,
    team_size: project.teamSize,
    banner_preset: project.bannerPreset,
    logo_glyph: project.logoGlyph,
    logo_url: project.logoUrl ?? null,
    banner_url: project.bannerUrl ?? null,
    verified_revenue: false,
    monthly_revenue_sek: project.monthlyRevenueSek,
    revenue_label: project.revenueLabel,
    revenue_delta: project.revenueDelta ?? null,
    featured: false,
    metrics: project.metrics,
    revenue_history: project.revenueHistory,
    tags: project.tags,
    created_by: creatorId,
    created_at: project.createdAt,
  });

  if (projError) return { error: projError.message };

  const { error: founderError } = await supabase
    .from("project_founders")
    .insert({
      project_id: project.id,
      user_id: creatorId,
      title: founderTitle,
    });
  if (founderError) return { error: founderError.message };

  if (project.milestones.length > 0) {
    await supabase.from("project_milestones").insert(
      project.milestones.map((m) => ({
        id: m.id,
        project_id: project.id,
        title: m.title,
        date: m.date,
        description: m.description,
        metric_badge: m.metricBadge ?? null,
        kind: m.kind,
      }))
    );
  }

  await Promise.all([
    supabase
      .from("project_follows")
      .insert({ project_id: project.id, user_id: creatorId }),
    supabase
      .from("project_upvotes")
      .insert({ project_id: project.id, user_id: creatorId }),
  ]);

  return {};
}

export async function dbUpdateProject(
  projectId: string,
  input: {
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
    metrics?: ProjectMetric[];
  }
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const payload: Record<string, unknown> = {
    tagline: input.tagline.trim(),
    description: input.description.trim(),
    business_model: input.businessModel.trim(),
    looking_for: input.lookingFor.trim(),
    stage: input.stage,
    website: input.website?.trim() || null,
    revenue_label: input.revenueLabel.trim() || "Pre-revenue",
    revenue_delta: input.revenueDelta?.trim() || null,
    monthly_revenue_sek: input.monthlyRevenueSek,
  };
  if (input.name?.trim()) payload.name = input.name.trim();
  if (input.category) payload.category = input.category;
  if (input.city?.trim()) payload.city = input.city.trim();
  if (input.teamSize?.trim()) payload.team_size = input.teamSize.trim();
  if (input.bannerPreset) payload.banner_preset = input.bannerPreset;
  if (input.bannerUrl !== undefined) payload.banner_url = input.bannerUrl || null;
  if (input.logoUrl !== undefined) payload.logo_url = input.logoUrl || null;
  if (input.metrics) payload.metrics = input.metrics;

  const { error } = await supabase
    .from("projects")
    .update(payload)
    .eq("id", projectId);
  return error ? { error: error.message } : {};
}

export async function dbToggleProjectRelation(
  table: "project_follows" | "project_upvotes",
  projectId: string,
  userId: string,
  shouldAdd: boolean
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = shouldAdd
    ? await supabase
        .from(table)
        .insert({ project_id: projectId, user_id: userId })
    : await supabase
        .from(table)
        .delete()
        .eq("project_id", projectId)
        .eq("user_id", userId);
  return error ? { error: error.message } : {};
}

export async function dbAddMilestone(
  projectId: string,
  milestone: Milestone
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("project_milestones").insert({
    id: milestone.id,
    project_id: projectId,
    title: milestone.title,
    date: milestone.date,
    description: milestone.description,
    metric_badge: milestone.metricBadge ?? null,
    kind: milestone.kind,
  });
  return error ? { error: error.message } : {};
}

export async function dbAddProjectComment(
  comment: ProjectComment
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("project_comments").insert({
    id: comment.id,
    project_id: comment.projectId,
    author_id: comment.authorId,
    content: comment.content,
    created_at: comment.createdAt,
  });
  return error ? { error: error.message } : {};
}

export async function dbDeleteProjectComment(
  commentId: string
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase
    .from("project_comments")
    .delete()
    .eq("id", commentId);
  return error ? { error: error.message } : {};
}

export async function dbToggleCommentLike(
  commentId: string,
  userId: string,
  shouldAdd: boolean
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = shouldAdd
    ? await supabase
        .from("project_comment_likes")
        .insert({ comment_id: commentId, user_id: userId })
    : await supabase
        .from("project_comment_likes")
        .delete()
        .eq("comment_id", commentId)
        .eq("user_id", userId);
  return error ? { error: error.message } : {};
}

// ----------------------------------------------------------------------------
// Profile & Social Graph Mutations
// ----------------------------------------------------------------------------

export async function dbToggleUserFollow(
  followerId: string,
  followingId: string,
  shouldAdd: boolean
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = shouldAdd
    ? await supabase
        .from("user_follows")
        .insert({ follower_id: followerId, following_id: followingId })
    : await supabase
        .from("user_follows")
        .delete()
        .eq("follower_id", followerId)
        .eq("following_id", followingId);
  return error ? { error: error.message } : {};
}

export async function dbUpdateProfile(
  userId: string,
  fields: {
    name: string;
    handle?: string;
    headline: string;
    bio: string;
    city: string;
    website?: string;
    avatarUrl?: string;
    role: UserRole;
    ambitionTags: string[];
    onboarded?: boolean;
  }
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const payload: Record<string, unknown> = {
    name: fields.name,
    headline: fields.headline,
    bio: fields.bio,
    city: fields.city,
    website: fields.website ?? null,
    role: fields.role,
    ambition_tags: fields.ambitionTags,
  };
  if (fields.handle) payload.handle = fields.handle;
  if (fields.avatarUrl !== undefined) payload.avatar_url = fields.avatarUrl || null;
  if (fields.onboarded !== undefined) payload.onboarded = fields.onboarded;

  const { error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId);
  return error ? { error: error.message } : {};
}

// ----------------------------------------------------------------------------
// Notifications & Direct Messages
// ----------------------------------------------------------------------------

export async function dbCreateNotification(params: {
  recipientId: string;
  actorId: string;
  kind: NotificationItem["kind"];
  message: string;
  href: string;
}): Promise<void> {
  if (!params.recipientId || params.recipientId === params.actorId) return;
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.from("notifications").insert({
    user_id: params.recipientId,
    actor_id: params.actorId,
    kind: params.kind,
    message: params.message,
    href: params.href,
  });
}

export async function dbMarkAllNotificationsRead(
  userId: string
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("user_id", userId)
    .eq("read", false);
  return error ? { error: error.message } : {};
}

export async function dbSendDirectMessage(
  msg: DirectMessage
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase.from("direct_messages").insert({
    id: msg.id,
    sender_id: msg.senderId,
    recipient_id: msg.recipientId,
    content: msg.content,
    read: false,
    created_at: msg.createdAt,
  });
  return error ? { error: error.message } : {};
}

export async function dbMarkConversationRead(
  currentUserId: string,
  otherUserId: string
): Promise<DbResult> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return {};
  const { error } = await supabase
    .from("direct_messages")
    .update({ read: true })
    .eq("sender_id", otherUserId)
    .eq("recipient_id", currentUserId)
    .eq("read", false);
  return error ? { error: error.message } : {};
}
