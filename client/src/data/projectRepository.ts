import type { ProjectRecord } from '../types/project';
import { deleteAssetData } from './assetStorage';
import {
  loadSupabaseConfig,
  supabaseDeleteProject,
  supabaseListProjects,
  supabaseUpsertProject,
} from './supabaseRepository';

/**
 * Dual-mode Project Repository:
 * - Always writes locally (LocalStorage + IndexedDB) for instant zero-latency offline reliability.
 * - Automatically mirrors to Supabase Cloud when Supabase config is enabled.
 */
export interface IProjectRepository {
  list(): Promise<ProjectRecord[]>;
  getById(id: string): Promise<ProjectRecord | null>;
  save(project: ProjectRecord): Promise<ProjectRecord>;
  delete(id: string): Promise<void>;
  syncAllToSupabase(): Promise<{ synced: number; error?: string }>;
  getActiveProjectId(): string | null;
  setActiveProjectId(id: string | null): void;
}

const STORAGE_KEY = 'motion_ai_studio_projects_v1';
const ACTIVE_ID_KEY = 'motion_ai_studio_active_project_v1';

class HybridProjectRepository implements IProjectRepository {
  private readAllLocal(): ProjectRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as ProjectRecord[]) : [];
    } catch {
      return [];
    }
  }

  private writeAllLocal(projects: ProjectRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (err) {
      console.error('[ProjectRepository] LocalStorage save failed:', err);
    }
  }

  async list(): Promise<ProjectRecord[]> {
    const localProjects = this.readAllLocal();
    const cfg = loadSupabaseConfig();

    if (cfg.enabled) {
      try {
        const remote = await supabaseListProjects(cfg);
        // Merge remote + local keeping newest updatedAt per project ID
        const merged = new Map<string, ProjectRecord>();
        for (const p of localProjects) merged.set(p.id, p);
        for (const p of remote) {
          const existing = merged.get(p.id);
          if (!existing || new Date(p.updatedAt) > new Date(existing.updatedAt)) {
            merged.set(p.id, p);
          }
        }
        const sorted = Array.from(merged.values()).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        this.writeAllLocal(sorted);
        return sorted;
      } catch (err) {
        console.warn('[ProjectRepository] Supabase list fallback to local:', err);
      }
    }

    return localProjects.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getById(id: string): Promise<ProjectRecord | null> {
    return this.readAllLocal().find((p) => p.id === id) ?? null;
  }

  async save(project: ProjectRecord): Promise<ProjectRecord> {
    const projects = this.readAllLocal();
    const updated: ProjectRecord = {
      ...project,
      updatedAt: new Date().toISOString(),
    };
    const index = projects.findIndex((p) => p.id === updated.id);
    if (index >= 0) {
      projects[index] = updated;
    } else {
      projects.unshift(updated);
    }
    this.writeAllLocal(projects);

    const cfg = loadSupabaseConfig();
    if (cfg.enabled) {
      try {
        await supabaseUpsertProject(cfg, updated);
      } catch (err) {
        console.warn('[ProjectRepository] Supabase upsert failed (saved locally):', err);
      }
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const projects = this.readAllLocal();
    const target = projects.find((p) => p.id === id);
    if (target) {
      await Promise.all(target.assets.map((asset) => deleteAssetData(asset.id)));
    }
    const next = projects.filter((p) => p.id !== id);
    this.writeAllLocal(next);
    if (this.getActiveProjectId() === id) {
      this.setActiveProjectId(null);
    }

    const cfg = loadSupabaseConfig();
    if (cfg.enabled) {
      try {
        await supabaseDeleteProject(cfg, id);
      } catch (err) {
        console.warn('[ProjectRepository] Supabase delete failed:', err);
      }
    }
  }

  async syncAllToSupabase(): Promise<{ synced: number; error?: string }> {
    const cfg = loadSupabaseConfig();
    if (!cfg.enabled) {
      return { synced: 0, error: 'Supabase 연동이 활성화되어 있지 않습니다.' };
    }
    const localProjects = this.readAllLocal();
    try {
      for (const proj of localProjects) {
        await supabaseUpsertProject(cfg, proj);
      }
      return { synced: localProjects.length };
    } catch (err) {
      return { synced: 0, error: (err as Error).message };
    }
  }

  getActiveProjectId(): string | null {
    try {
      return localStorage.getItem(ACTIVE_ID_KEY);
    } catch {
      return null;
    }
  }

  setActiveProjectId(id: string | null): void {
    try {
      if (id) {
        localStorage.setItem(ACTIVE_ID_KEY, id);
      } else {
        localStorage.removeItem(ACTIVE_ID_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}

export const projectRepository: IProjectRepository = new HybridProjectRepository();
