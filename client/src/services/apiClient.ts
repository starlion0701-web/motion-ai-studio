import type { DesignJSON, DesignStylePreset } from '../types/designSchema';
import type { ApiStatusInfo, ConceptBrief, ProjectAsset } from '../types/project';
import { validateDesignJSON } from '../compiler/designValidator';
import { generateDemoDesign } from '../data/demoGenerator';
import { applyLocalAiRevision } from '../data/autoDirector';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export interface UrlAnalysisResult {
  ok: boolean;
  url: string;
  method?: 'direct-html' | 'tavily-ai' | 'gemini-brand' | 'domain-fallback';
  title?: string;
  description?: string;
  headings?: string[];
  colors?: string[];
  stylePreset?: DesignStylePreset;
  recommendedConcept?: string;
  message: string;
}

export interface ReviseWebsiteResult {
  design: DesignJSON;
  source: 'gemini-api' | 'demo-engine';
  summary: string;
}

export async function checkBackendHealth(): Promise<ApiStatusInfo> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2200);
    const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    window.clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const geminiConfigured = Boolean(data.gemini_configured);
    return {
      checked: true,
      online: true,
      geminiConfigured,
      mode: geminiConfigured ? 'live' : 'demo',
      model: typeof data.model === 'string' ? data.model : 'gemini-3.5-flash-lite',
      message: geminiConfigured
        ? 'FastAPI + Gemini API 실시간 연결됨'
        : 'FastAPI 연결됨 (GEMINI_API_KEY 미설정 · 데모 엔진 활성)',
    };
  } catch {
    return {
      checked: true,
      online: false,
      geminiConfigured: false,
      mode: 'demo',
      model: 'demo-compiler-v1',
      message: '백엔드 오프라인 · 로컬 데모 엔진 모드로 정상 작동',
    };
  }
}

export async function analyzeReferenceUrlApi(url: string): Promise<UrlAnalysisResult> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`${API_BASE}/api/analyze-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ url }),
    });
    window.clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as UrlAnalysisResult;
  } catch {
    return {
      ok: false,
      url,
      message: '백엔드 서버가 오프라인이거나 URL에 접근할 수 없습니다. 입력한 URL은 참고 정보로 저장됩니다.',
    };
  }
}

export interface GenerateWebsiteResult {
  design: DesignJSON;
  source: 'gemini-api' | 'demo-engine';
  usedVision: boolean;
  usedReferenceUrl: boolean;
  validationWarnings: number;
  validationErrors: number;
  note: string;
}

export async function generateWebsiteDesign(
  projectName: string,
  concept: ConceptBrief,
  assets: ProjectAsset[],
  preferLiveApi: boolean,
  imagePreviews: string[] = []
): Promise<GenerateWebsiteResult> {
  if (preferLiveApi) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 22000);
      const res = await fetch(`${API_BASE}/api/generate-design`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          project_name: projectName,
          concept,
          assets: assets.map((a) => ({
            id: a.id,
            name: a.name,
            kind: a.kind,
            role: a.role,
          })),
          image_previews: imagePreviews.slice(0, 2),
        }),
      });
      window.clearTimeout(timer);

      if (res.ok) {
        const payload = await res.json();
        if (payload?.design) {
          const validated = validateDesignJSON(payload.design);
          const usedVision = Boolean(payload.used_vision);
          const usedRef = Boolean(payload.used_reference_url);
          const extras = [
            usedVision ? '이미지 비전 분석' : '',
            usedRef ? '참고 URL 분석' : '',
          ]
            .filter(Boolean)
            .join(' · ');

          return {
            design: validated.compiledDesign,
            source: payload.source === 'gemini-api' ? 'gemini-api' : 'demo-engine',
            usedVision,
            usedReferenceUrl: usedRef,
            validationWarnings: validated.warnings.length,
            validationErrors: validated.errors.length,
            note:
              payload.source === 'gemini-api'
                ? `Gemini AI로 웹사이트를 생성하고 검증했습니다.${extras ? ` (${extras} 반영)` : ''}`
                : '백엔드 데모 엔진으로 웹사이트를 생성하고 검증했습니다.',
          };
        }
      }
    } catch {
      // Graceful fallback to local deterministic Demo Mode
    }
  }

  const demoDesign = generateDemoDesign(projectName, concept, assets);
  const validated = validateDesignJSON(demoDesign);
  return {
    design: validated.compiledDesign,
    source: 'demo-engine',
    usedVision: false,
    usedReferenceUrl: false,
    validationWarnings: validated.warnings.length,
    validationErrors: validated.errors.length,
    note: '데모 AI 컴파일러로 컨셉·에셋 기반 웹사이트를 생성하고 검증했습니다.',
  };
}

export async function reviseWebsiteWithAi(
  currentDesign: DesignJSON,
  instruction: string,
  preferLiveApi: boolean,
  sectionId?: string
): Promise<ReviseWebsiteResult> {
  if (preferLiveApi) {
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 24000);
      const res = await fetch(`${API_BASE}/api/revise-design`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          current_design: currentDesign,
          instruction,
          section_id: sectionId ?? null,
        }),
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const payload = await res.json();
        if (payload?.design && payload.source === 'gemini-api') {
          const validated = validateDesignJSON(payload.design);
          return {
            design: validated.compiledDesign,
            source: 'gemini-api',
            summary: String(
              payload.summary || 'AI가 요청하신 내용에 맞춰 웹사이트를 자동 수정했습니다.'
            ),
          };
        }
      }
    } catch {
      // Fallback to local smart auto-director rules
    }
  }

  const localRevised = applyLocalAiRevision(currentDesign, instruction);
  return {
    design: localRevised,
    source: 'demo-engine',
    summary: `"${instruction}" 요청에 맞춰 테마·모션·구성을 자동 조정했습니다.`,
  };
}

export interface IntegrationsStatus {
  blender_installed: boolean;
  blender_path?: string | null;
  codex_cli_installed: boolean;
  openai_configured: boolean;
  gemini_configured: boolean;
  tavily_configured: boolean;
  active_code_engine: string;
  image_model: string;
}

export async function fetchIntegrationsStatus(): Promise<IntegrationsStatus> {
  try {
    const res = await fetch(`${API_BASE}/api/integrations/status`);
    if (res.ok) return (await res.json()) as IntegrationsStatus;
  } catch {
    // offline fallback
  }
  return {
    blender_installed: false,
    codex_cli_installed: false,
    openai_configured: false,
    gemini_configured: false,
    tavily_configured: false,
    active_code_engine: 'demo-templates',
    image_model: 'studio-svg-engine',
  };
}

export async function generateAiImageApi(
  prompt: string,
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8'
): Promise<{ ok: boolean; source: string; data_url: string; message: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/generate-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
      }),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback below
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600"><rect width="960" height="600" fill="#080914"/><circle cx="320" cy="240" r="240" fill="${primaryColor}" opacity="0.45"/><circle cx="660" cy="380" r="220" fill="${secondaryColor}" opacity="0.4"/></svg>`;
  return {
    ok: true,
    source: 'local-fallback',
    data_url: `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`,
    message: '오프라인 제너레이티브 비주얼 이미지를 생성했습니다.',
  };
}

export interface BlenderScriptResult {
  ok: boolean;
  source: string;
  title: string;
  summary: string;
  web_preset: 'torus-knot' | 'cyber-rings' | 'holo-cube' | 'neon-sphere' | 'metallic-capsule';
  script: string;
  blender_installed: boolean;
}

export async function generateBlenderScriptApi(
  prompt: string,
  primaryColor = '#8b5cf6',
  secondaryColor = '#38bdf8'
): Promise<BlenderScriptResult> {
  try {
    const res = await fetch(`${API_BASE}/api/blender/generate-script`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, primary_color: primaryColor, secondary_color: secondaryColor }),
    });
    if (res.ok) return (await res.json()) as BlenderScriptResult;
  } catch {
    // fallback
  }
  return {
    ok: true,
    source: 'local-fallback',
    title: '커스텀 3D 오브제',
    summary: '오프라인 기본 Blender bpy 스크립트를 생성했습니다.',
    web_preset: 'torus-knot',
    script: 'import bpy\nbpy.ops.mesh.primitive_torus_add()\n',
    blender_installed: false,
  };
}

export async function renderBlenderGlbApi(
  script: string
): Promise<{ ok: boolean; blender_installed: boolean; data_url?: string; filename?: string; message: string; install_url?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/blender/render-glb`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ script }),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback
  }
  return {
    ok: false,
    blender_installed: false,
    message: '백엔드 서버에 연결할 수 없어 로컬 Blender 실행을 건너뛰었습니다.',
  };
}

export async function generateCodexCodeApi(
  prompt: string,
  projectTitle: string
): Promise<{ ok: boolean; engine: string; component_name: string; summary: string; code: string; codex_prompt: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/codex/generate-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, project_title: projectTitle }),
    });
    if (res.ok) return await res.json();
  } catch {
    // fallback
  }
  return {
    ok: true,
    engine: 'demo-templates',
    component_name: 'CustomMotionComponent',
    summary: '백엔드 오프라인 데모 컴포넌트 코드를 생성했습니다.',
    code: 'export function CustomMotionComponent() { return null; }',
    codex_prompt: prompt,
  };
}
