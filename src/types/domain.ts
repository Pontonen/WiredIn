export type UserRole =
  | "E-com"
  | "Appskapare"
  | "AI & Tech"
  | "Investerare"
  | "SaaS"
  | "Media"
  | "Bygger";

export type ProjectCategory =
  | "E-com & Dropshipping"
  | "Appar"
  | "AI"
  | "SaaS"
  | "Fintech"
  | "Media & Content"
  | "Övrigt";

export type ProjectStage = "Idé" | "Bygger" | "Lanserad" | "Skalar" | "Lönsam";

export type BannerPreset = "grid" | "diagonal" | "radial" | "horizon" | "signal";

export interface User {
  id: string;
  handle: string;
  name: string;
  role: UserRole;
  headline: string;
  bio: string;
  city: string;
  website?: string;
  avatarTone: string;
  avatarUrl?: string;
  verified: boolean;
  isAdmin?: boolean;
  onboarded?: boolean;
  joinedAt: string;
  followingUserIds: string[];
  followerBaseCount: number;
  ambitionTags: string[];
}

export interface ProjectMetric {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  sublabel?: string;
}

export interface RevenuePoint {
  month: string;
  amount: number;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  description: string;
  metricBadge?: string;
  kind: "revenue" | "launch" | "growth" | "award" | "team";
}

export interface ProjectComment {
  id: string;
  projectId: string;
  authorId: string;
  content: string;
  createdAt: string;
  likedByIds: string[];
  likeBaseCount: number;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  businessModel: string;
  lookingFor: string;
  category: ProjectCategory;
  stage: ProjectStage;
  city: string;
  website?: string;
  founded: string;
  teamSize: string;
  bannerPreset: BannerPreset;
  logoGlyph: string;
  logoUrl?: string;
  bannerUrl?: string;
  verifiedRevenue: boolean;
  monthlyRevenueSek: number | null;
  revenueLabel: string;
  revenueDelta?: string;
  featured: boolean;
  founderIds: { userId: string; title: string }[];
  metrics: ProjectMetric[];
  revenueHistory: RevenuePoint[];
  milestones: Milestone[];
  tags: string[];
  followerBaseCount: number;
  followedByIds: string[];
  upvoteBaseCount: number;
  upvotedByIds: string[];
  createdBy?: string;
  createdAt: string;
}

export interface PostMilestone {
  label: string;
  value: string;
  delta?: string;
}

export interface PostReply {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
  tags: string[];
  projectId?: string;
  milestone?: PostMilestone;
  likeBaseCount: number;
  likedByIds: string[];
  repostBaseCount: number;
  repostedByIds: string[];
  bookmarkedByIds: string[];
  views: number;
  replies: PostReply[];
}

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  source: string;
  publishedAt: string;
  postCountLabel: string;
  summary: string;
  takeaways: string[];
  relatedTag: string;
}

export interface NotificationItem {
  id: string;
  kind: "like" | "comment" | "follow" | "upvote" | "system";
  actorId?: string;
  message: string;
  href: string;
  createdAt: string;
  read: boolean;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export type ProHelpStatus = "ny" | "pågår" | "klar";

export interface ProHelpRequest {
  id: string;
  userId?: string;
  topic: string;
  message: string;
  status: ProHelpStatus;
  createdAt: string;
}

export interface PlatformState {
  version: number;
  currentUserId: string | null;
  users: User[];
  projects: Project[];
  posts: Post[];
  projectComments: ProjectComment[];
  news: NewsItem[];
  notifications: NotificationItem[];
  directMessages: DirectMessage[];
  proHelpRequests: ProHelpRequest[];
}
