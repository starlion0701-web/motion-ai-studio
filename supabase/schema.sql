-- MOTION AI STUDIO — Supabase Database Schema (Phase 2)
-- Supabase SQL Editor에 붙여넣고 실행하면 프로젝트 클라우드 저장 테이블이 생성됩니다.

create table if not exists public.motion_projects (
  id text primary key,
  name text not null,
  description text not null default '',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_motion_projects_updated_at
  on public.motion_projects (updated_at desc);

alter table public.motion_projects enable row level security;

-- 개발/데모 환경용 정책 (프로덕션에서는 auth.uid() 기반 정책으로 제한하세요)
drop policy if exists "Allow anon CRUD on motion_projects" on public.motion_projects;
create policy "Allow anon CRUD on motion_projects"
  on public.motion_projects
  for all
  using (true)
  with check (true);
