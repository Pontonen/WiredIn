import type { PlatformState, Post, Project, User } from "@/types/domain";

export interface SearchResults {
  projects: Project[];
  users: User[];
  posts: Post[];
}

export function searchPlatform(
  state: PlatformState,
  rawQuery: string
): SearchResults {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      projects: state.projects,
      users: state.users,
      posts: state.posts,
    };
  }

  const normalized = q.replace(/^[#@]/, "");
  const usersById = new Map(state.users.map((u) => [u.id, u]));
  const projectsById = new Map(state.projects.map((p) => [p.id, p]));

  const projects = state.projects.filter((project) => {
    const haystack = [
      project.name,
      project.slug,
      project.tagline,
      project.description,
      project.category,
      project.stage,
      project.city,
      project.businessModel,
      project.lookingFor,
      ...project.tags,
      ...project.founderIds.map((f) => usersById.get(f.userId)?.name ?? ""),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized) || haystack.includes(q);
  });

  const users = state.users.filter((user) => {
    const haystack = [
      user.name,
      user.handle,
      user.role,
      user.headline,
      user.bio,
      user.city,
      ...user.ambitionTags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized) || haystack.includes(q);
  });

  const posts = state.posts.filter((post) => {
    const author = usersById.get(post.authorId);
    const project = post.projectId ? projectsById.get(post.projectId) : undefined;
    const haystack = [
      post.content,
      ...post.tags,
      author?.name ?? "",
      author?.handle ?? "",
      project?.name ?? "",
      post.milestone?.label ?? "",
      post.milestone?.value ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized) || haystack.includes(q);
  });

  return { projects, users, posts };
}
