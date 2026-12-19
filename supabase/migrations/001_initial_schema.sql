-- ============================================================================
-- wired.in — Initial Production Schema (Supabase / PostgreSQL)
-- Run in Supabase SQL Editor or via `supabase db push`
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Profiles (1-to-1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null,
  name text not null,
  role text not null default 'Bygger',
  headline text not null default '',
  bio text not null default '',
  city text not null default 'Stockholm',
  website text,
  avatar_tone text not null default 'from-zinc-700 to-zinc-900',
  avatar_url text,
  verified boolean not null default false,
  is_admin boolean not null default false,
  ambition_tags text[] not null default '{}',
  onboarded boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_handle on public.profiles (handle);

-- ----------------------------------------------------------------------------
-- 2. User Follows
-- ----------------------------------------------------------------------------
create table if not exists public.user_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- ----------------------------------------------------------------------------
-- 3. Projects & Related Tables
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text not null,
  description text not null,
  business_model text not null default '',
  looking_for text not null default '',
  category text not null,
  stage text not null,
  city text not null default 'Stockholm',
  website text,
  founded text not null default '2026',
  team_size text not null default '1 person',
  banner_preset text not null default 'grid',
  logo_glyph text not null default 'monogram',
  logo_url text,
  banner_url text,
  verified_revenue boolean not null default false,
  monthly_revenue_sek integer,
  revenue_label text not null default 'Pre-revenue',
  revenue_delta text,
  featured boolean not null default false,
  metrics jsonb not null default '[]'::jsonb,
  revenue_history jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_projects_slug on public.projects (slug);
create index if not exists idx_projects_featured on public.projects (featured) where featured = true;

create table if not exists public.project_founders (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Grundare',
  primary key (project_id, user_id)
);

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  date text not null,
  description text not null default '',
  metric_badge text,
  kind text not null default 'launch',
  created_at timestamptz not null default now()
);

create index if not exists idx_project_milestones_project on public.project_milestones (project_id);

create table if not exists public.project_follows (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.project_upvotes (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_comments_project on public.project_comments (project_id, created_at desc);

create table if not exists public.project_comment_likes (
  comment_id uuid not null references public.project_comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 4. Feed Posts, Engagement & Replies
-- ----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  tags text[] not null default '{}',
  project_id uuid references public.projects(id) on delete set null,
  milestone jsonb,
  views integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts (created_at desc);
create index if not exists idx_posts_author on public.posts (author_id);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_reposts (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_bookmarks (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.post_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_post_replies_post on public.post_replies (post_id, created_at asc);

-- ----------------------------------------------------------------------------
-- 5. Notifications, Direct Messages & Pro-Help Requests
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  message text not null,
  href text not null default '/',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_dm_participants on public.direct_messages (sender_id, recipient_id, created_at desc);
create index if not exists idx_dm_recipient on public.direct_messages (recipient_id, read);

create table if not exists public.pro_help_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  topic text not null,
  message text not null,
  status text not null default 'ny' check (status in ('ny', 'pågår', 'klar')),
  created_at timestamptz not null default now()
);

create index if not exists idx_pro_help_created on public.pro_help_requests (created_at desc);

-- ============================================================================
-- Row-Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.user_follows enable row level security;
alter table public.projects enable row level security;
alter table public.project_founders enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_follows enable row level security;
alter table public.project_upvotes enable row level security;
alter table public.project_comments enable row level security;
alter table public.project_comment_likes enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_reposts enable row level security;
alter table public.post_bookmarks enable row level security;
alter table public.post_replies enable row level security;
alter table public.notifications enable row level security;
alter table public.direct_messages enable row level security;
alter table public.pro_help_requests enable row level security;

-- Public read policies for community discovery
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Public read user_follows" on public.user_follows for select using (true);
create policy "Auth manage own user_follows" on public.user_follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

create policy "Public read projects" on public.projects for select using (true);
create policy "Auth create projects" on public.projects for insert with check (auth.uid() = created_by);
create policy "Creators update projects" on public.projects for update using (
  auth.uid() = created_by or exists (
    select 1 from public.project_founders pf where pf.project_id = id and pf.user_id = auth.uid()
  )
);

create policy "Public read project_founders" on public.project_founders for select using (true);
create policy "Founders manage project_founders" on public.project_founders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read project_milestones" on public.project_milestones for select using (true);
create policy "Founders insert project_milestones" on public.project_milestones for insert with check (
  exists (select 1 from public.project_founders pf where pf.project_id = project_id and pf.user_id = auth.uid())
);

create policy "Public read project_follows" on public.project_follows for select using (true);
create policy "Auth manage own project_follows" on public.project_follows for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read project_upvotes" on public.project_upvotes for select using (true);
create policy "Auth manage own project_upvotes" on public.project_upvotes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read project_comments" on public.project_comments for select using (true);
create policy "Auth create project_comments" on public.project_comments for insert with check (auth.uid() = author_id);
create policy "Auth delete own project_comments" on public.project_comments for delete using (auth.uid() = author_id);

create policy "Public read project_comment_likes" on public.project_comment_likes for select using (true);
create policy "Auth manage own comment_likes" on public.project_comment_likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read posts" on public.posts for select using (true);
create policy "Auth create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Auth delete own posts" on public.posts for delete using (auth.uid() = author_id);

create policy "Public read post_likes" on public.post_likes for select using (true);
create policy "Auth manage own post_likes" on public.post_likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read post_reposts" on public.post_reposts for select using (true);
create policy "Auth manage own post_reposts" on public.post_reposts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Own read post_bookmarks" on public.post_bookmarks for select using (auth.uid() = user_id);
create policy "Auth manage own post_bookmarks" on public.post_bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Public read post_replies" on public.post_replies for select using (true);
create policy "Auth create post_replies" on public.post_replies for insert with check (auth.uid() = author_id);
create policy "Auth delete own post_replies" on public.post_replies for delete using (auth.uid() = author_id);

-- Private tables
create policy "Own read notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Own update notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "Auth insert notifications" on public.notifications for insert with check (auth.uid() is not null);

create policy "Participants read direct_messages" on public.direct_messages for select using (
  auth.uid() = sender_id or auth.uid() = recipient_id
);
create policy "Sender insert direct_messages" on public.direct_messages for insert with check (
  auth.uid() = sender_id
);
create policy "Recipient update direct_messages read" on public.direct_messages for update using (
  auth.uid() = recipient_id
);

create policy "Insert pro_help_requests" on public.pro_help_requests for insert with check (
  user_id is null or auth.uid() = user_id
);
create policy "Owner or admin read pro_help_requests" on public.pro_help_requests for select using (
  auth.uid() = user_id or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true
  )
);
create policy "Admin update pro_help_requests" on public.pro_help_requests for update using (
  exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true
  )
);

-- ============================================================================
-- Auth Trigger: Auto-create Profile Row on User Signup
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  base_handle text;
  final_handle text;
begin
  raw_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'byggare'), '@', 1)
  );
  base_handle := regexp_replace(lower(raw_name), '[^a-z0-9]+', '', 'g');
  if length(base_handle) < 3 then
    base_handle := 'byggare';
  end if;
  final_handle := base_handle || '_' || substr(replace(new.id::text, '-', ''), 1, 5);

  insert into public.profiles (id, handle, name, avatar_url, onboarded)
  values (
    new.id,
    final_handle,
    raw_name,
    new.raw_user_meta_data ->> 'avatar_url',
    false
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Storage Buckets & Policies
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('project-media', 'project-media', true)
on conflict (id) do nothing;

create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Auth upload own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Auth update own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Public read project-media"
  on storage.objects for select
  using (bucket_id = 'project-media');

create policy "Auth upload own project-media"
  on storage.objects for insert
  with check (
    bucket_id = 'project-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Auth update own project-media"
  on storage.objects for update
  using (
    bucket_id = 'project-media'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
