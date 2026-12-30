import type { ProjectRecord } from '../types/project';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  enabled: boolean;
}

const CONFIG_KEY = 'motion_ai_studio_supabase_cfg_v1';

export const SUPABASE_SETUP_SQL = `create table if not exists public.motion_projects (
  id text primary key,
  name text not null,
  description text not null default '',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.motion_projects enable row level security;

create policy "Allow anon CRUD on motion_projects"
  on public.motion_projects for all using (true) with check (true);`;

export function loadSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? '';
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      return {
        url: parsed.url ?? envUrl,
        anonKey: parsed.anonKey ?? envKey,
        enabled: Boolean(parsed.enabled && (parsed.url || envUrl) && (parsed.anonKey || envKey)),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    url: envUrl,
    anonKey: envKey,
    enabled: Boolean(envUrl && envKey),
  };
}

export function saveSupabaseConfig(cfg: SupabaseConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

function buildHeaders(anonKey: string): HeadersInit {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  };
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

export async function testSupabaseConnection(
  url: string,
  anonKey: string
): Promise<{ ok: boolean; message: string }> {
  const base = normalizeUrl(url);
  if (!base || !anonKey.trim()) {
    return { ok: false, message: 'Supabase URL과 Anon Key를 모두 입력해 주세요.' };
  }
  try {
    const res = await fetch(`${base}/rest/v1/motion_projects?select=id&limit=1`, {
      headers: buildHeaders(anonKey.trim()),
    });
    if (res.ok) {
      return { ok: true, message: 'Supabase motion_projects 테이블 연결에 성공했습니다!' };
    }
    if (res.status === 404) {
      return {
        ok: false,
        message: '연결되었으나 motion_projects 테이블이 없습니다. 아래 SQL을 먼저 실행해 주세요.',
      };
    }
    return { ok: false, message: `연결 실패 (HTTP ${res.status}): 키 또는 권한을 확인하세요.` };
  } catch (err) {
    return { ok: false, message: `네트워크 오류: ${(err as Error).message}` };
  }
}

export async function supabaseListProjects(cfg: SupabaseConfig): Promise<ProjectRecord[]> {
  const base = normalizeUrl(cfg.url);
  const res = await fetch(
    `${base}/rest/v1/motion_projects?select=payload&order=updated_at.desc`,
    { headers: buildHeaders(cfg.anonKey) }
  );
  if (!res.ok) throw new Error(`Supabase list failed (${res.status})`);
  const rows = (await res.json()) as { payload: ProjectRecord }[];
  return rows.map((r) => r.payload).filter(Boolean);
}

export async function supabaseUpsertProject(
  cfg: SupabaseConfig,
  project: ProjectRecord
): Promise<void> {
  const base = normalizeUrl(cfg.url);
  const res = await fetch(`${base}/rest/v1/motion_projects`, {
    method: 'POST',
    headers: {
      ...buildHeaders(cfg.anonKey),
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify({
      id: project.id,
      name: project.name,
      description: project.description,
      payload: project,
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    }),
  });
  if (!res.ok) throw new Error(`Supabase upsert failed (${res.status})`);
}

export async function supabaseDeleteProject(cfg: SupabaseConfig, id: string): Promise<void> {
  const base = normalizeUrl(cfg.url);
  const res = await fetch(
    `${base}/rest/v1/motion_projects?id=eq.${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers: buildHeaders(cfg.anonKey),
    }
  );
  if (!res.ok) throw new Error(`Supabase delete failed (${res.status})`);
}
