from __future__ import annotations

import base64
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import httpx

DEFAULT_GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


def detect_blender_executable() -> str | None:
    found = shutil.which("blender")
    if found:
        return found
    base = Path(r"C:\Program Files\Blender Foundation")
    if base.exists():
        candidates = sorted(base.glob("Blender*/blender.exe"), reverse=True)
        if candidates:
            return str(candidates[0])
    return None


def get_integrations_status() -> dict[str, Any]:
    blender_path = detect_blender_executable()
    codex_path = shutil.which("codex")
    openai_key = bool((os.getenv("OPENAI_API_KEY") or "").strip())
    gemini_key = bool((os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip())
    tavily_key = bool((os.getenv("TAVILY_API_KEY") or "").strip())

    return {
        "blender_installed": bool(blender_path),
        "blender_path": blender_path,
        "codex_cli_installed": bool(codex_path),
        "codex_path": codex_path,
        "openai_configured": openai_key,
        "gemini_configured": gemini_key,
        "tavily_configured": tavily_key,
        "active_code_engine": "openai-codex" if openai_key else ("gemini-coder" if gemini_key else "demo-templates"),
        "image_model": os.getenv("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-lite-image"),
    }


def _fallback_blender_script(prompt: str, primary_color: str, preset: str) -> str:
    hex_clean = primary_color.lstrip("#")
    if len(hex_clean) == 6:
        r = int(hex_clean[0:2], 16) / 255.0
        g = int(hex_clean[2:4], 16) / 255.0
        b = int(hex_clean[4:6], 16) / 255.0
    else:
        r, g, b = 0.55, 0.36, 0.96

    return f'''# MOTION AI STUDIO — Blender 4.x Python (bpy) Auto-Generated 3D Scene
# Prompt: {prompt}
# 실행 방법: blender --background --python scene_builder.py

import os
import math
import bpy

# 1. 기존 기본 씬 초기화
bpy.ops.wm.read_factory_settings(use_empty=True)

# 2. 메인 3D 지오메트리 생성 ({preset})
bpy.ops.mesh.primitive_torus_add(
    major_radius=1.15,
    minor_radius=0.34,
    major_segments=64,
    minor_segments=32,
    location=(0, 0, 0),
)
main_obj = bpy.context.active_object
main_obj.name = "MotionStudioHeroMesh"
bpy.ops.object.shade_smooth()

# 보조 궤도 링 추가
bpy.ops.mesh.primitive_torus_add(
    major_radius=1.65,
    minor_radius=0.04,
    major_segments=72,
    minor_segments=16,
    rotation=(math.radians(55), math.radians(24), 0),
)
ring_obj = bpy.context.active_object
ring_obj.name = "OrbitRing"
bpy.ops.object.shade_smooth()

# 3. 메탈릭 네온 머티리얼 (Principled BSDF)
mat = bpy.data.materials.new(name="StudioNeonMetal")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = ({r:.3f}, {g:.3f}, {b:.3f}, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.88
    bsdf.inputs["Roughness"].default_value = 0.16
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = ({r:.3f}, {g:.3f}, {b:.3f}, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 0.45

main_obj.data.materials.append(mat)
ring_obj.data.materials.append(mat)

# 4. 스튜디오 3점 조명
bpy.ops.object.light_add(type="AREA", location=(3.5, -3.0, 4.0))
key_light = bpy.context.active_object
key_light.data.energy = 420
key_light.data.size = 3.0

bpy.ops.object.light_add(type="AREA", location=(-3.5, 2.5, 2.2))
rim_light = bpy.context.active_object
rim_light.data.energy = 260
rim_light.data.color = (0.22, 0.74, 0.97)

# 5. 웹 호환 GLB 자동 내보내기 (Three.js / React Three Fiber 즉시 로드 가능)
output_path = os.environ.get("MOTION_STUDIO_GLB_OUT", os.path.abspath("motion_studio_scene.glb"))
bpy.ops.export_scene.gltf(
    filepath=output_path,
    export_format="GLB",
    export_materials="EXPORT",
    export_apply=True,
)
print(f"[MOTION AI STUDIO] Exported GLB -> {{output_path}}")
'''


def _choose_web_preset(prompt: str) -> str:
    low = prompt.lower()
    if any(k in low for k in ("구", "스피커", "구체", "행성", "orb", "sphere", "crystal")):
        return "neon-sphere"
    if any(k in low for k in ("큐브", "박스", "칩", "서버", "블록", "cube", "matrix")):
        return "holo-cube"
    if any(k in low for k in ("링", "오르빗", "헤드폰", "워치", "ring", "orbit", "audio")):
        return "cyber-rings"
    if any(k in low for k in ("캡슐", "보틀", "화장품", "제품", "capsule", "bottle")):
        return "metallic-capsule"
    return "torus-knot"


def generate_blender_script(
    prompt: str,
    primary_color: str = "#8b5cf6",
    secondary_color: str = "#38bdf8",
) -> dict[str, Any]:
    """Generates executable Blender bpy Python script + matching real-time Web Three.js 3D preset."""
    web_preset = _choose_web_preset(prompt)
    api_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            sys_prompt = (
                "You are a senior Blender 4.x Python (bpy) Technical Artist & Three.js Engineer. "
                "Return ONLY valid JSON with keys:\n"
                '- "title": short Korean title for this 3D asset\n'
                '- "summary": 1-sentence Korean description of the 3D object & lighting\n'
                '- "webPreset": one of "torus-knot", "cyber-rings", "holo-cube", "neon-sphere", "metallic-capsule"\n'
                '- "script": complete, safe, self-contained Blender 4.x Python script using `import bpy, os, math` '
                "that clears the scene, creates procedural meshes + Principled BSDF metallic/emissive materials + studio lights, "
                "and exports GLB to `os.environ.get('MOTION_STUDIO_GLB_OUT', 'motion_studio_scene.glb')` via `bpy.ops.export_scene.gltf(...)`."
            )
            user_prompt = json.dumps(
                {
                    "prompt": prompt,
                    "primary_color": primary_color,
                    "secondary_color": secondary_color,
                },
                ensure_ascii=False,
            )
            resp = client.models.generate_content(
                model=DEFAULT_GEMINI_MODEL,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=sys_prompt,
                    response_mime_type="application/json",
                    temperature=0.5,
                ),
            )
            parsed = json.loads((resp.text or "").strip())
            if isinstance(parsed, dict) and isinstance(parsed.get("script"), str) and "bpy" in parsed["script"]:
                preset_val = parsed.get("webPreset")
                if preset_val not in ("torus-knot", "cyber-rings", "holo-cube", "neon-sphere", "metallic-capsule"):
                    preset_val = web_preset
                return {
                    "ok": True,
                    "source": "gemini-api",
                    "title": str(parsed.get("title") or "AI 생성 3D 오브젝트"),
                    "summary": str(parsed.get("summary") or "Blender bpy 스크립트와 웹 3D 프리뷰를 생성했습니다."),
                    "web_preset": preset_val,
                    "primary_color": primary_color,
                    "secondary_color": secondary_color,
                    "script": parsed["script"],
                    "blender_installed": bool(detect_blender_executable()),
                }
        except Exception as exc:
            print(f"[MOTION AI STUDIO] Blender script AI fallback: {exc}")

    return {
        "ok": True,
        "source": "demo-engine",
        "title": "커스텀 3D 네온 오브젝트",
        "summary": "Blender 4.x에서 즉시 실행해 GLB로 내보낼 수 있는 표준 bpy 스크립트입니다.",
        "web_preset": web_preset,
        "primary_color": primary_color,
        "secondary_color": secondary_color,
        "script": _fallback_blender_script(prompt, primary_color, web_preset),
        "blender_installed": bool(detect_blender_executable()),
    }


def render_blender_glb(script: str) -> dict[str, Any]:
    """Executes local Blender headless when installed to export a real .glb file."""
    blender_exe = detect_blender_executable()
    if not blender_exe:
        return {
            "ok": False,
            "blender_installed": False,
            "install_url": "https://www.blender.org/download/",
            "message": (
                "현재 PC에 Blender가 설치되어 있지 않습니다. Blender를 설치하거나, "
                "생성된 .py 스크립트를 다운로드해 실행한 뒤 추출된 .glb 파일을 업로드해 주세요."
            ),
        }

    with tempfile.TemporaryDirectory() as tmp:
        script_path = Path(tmp) / "scene_builder.py"
        glb_path = Path(tmp) / "output.glb"
        script_path.write_text(script, encoding="utf-8")

        env = os.environ.copy()
        env["MOTION_STUDIO_GLB_OUT"] = str(glb_path)

        try:
            proc = subprocess.run(
                [blender_exe, "--background", "--python", str(script_path)],
                env=env,
                capture_output=True,
                text=True,
                timeout=45,
            )
            if glb_path.exists() and glb_path.stat().st_size > 0:
                b64 = base64.b64encode(glb_path.read_bytes()).decode("ascii")
                return {
                    "ok": True,
                    "blender_installed": True,
                    "filename": "blender-generated-scene.glb",
                    "data_url": f"data:model/gltf-binary;base64,{b64}",
                    "message": "로컬 Blender에서 GLB 3D 모델을 추출해 웹 캔버스에 불러왔습니다!",
                }
            return {
                "ok": False,
                "blender_installed": True,
                "message": f"Blender 실행은 완료됐으나 GLB 파일이 생성되지 않았습니다: {(proc.stderr or proc.stdout)[-300:]}",
            }
        except Exception as exc:
            return {
                "ok": False,
                "blender_installed": True,
                "message": f"Blender 실행 오류: {exc}",
            }


def generate_codex_component(prompt: str, project_title: str = "MOTION AI STUDIO") -> dict[str, Any]:
    """
    Uses OpenAI API (Codex/GPT) when OPENAI_API_KEY is configured, or falls back seamlessly
    to Gemini Code Engine, producing production React + TypeScript + Three.js/Framer component code
    plus a CODEX_TASK.md handoff brief.
    """
    openai_key = (os.getenv("OPENAI_API_KEY") or "").strip()
    gemini_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()

    sys_instruction = (
        "You are a World-Class Creative Developer (Codex / React + TypeScript + Tailwind + Framer Motion + Three.js). "
        "Return ONLY valid JSON with keys:\n"
        '- "componentName": PascalCase React component name\n'
        '- "summary": 1-2 sentence Korean explanation of what the component does\n'
        '- "code": complete, clean, typed React TypeScript component code\n'
        '- "codexPrompt": concise Codex CLI prompt the user can paste into Codex to extend this project'
    )

    if openai_key:
        try:
            resp = httpx.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
                json={
                    "model": os.getenv("OPENAI_CODEX_MODEL", "gpt-4.1-mini"),
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": sys_instruction},
                        {"role": "user", "content": f"Project: {project_title}\nRequest: {prompt}"},
                    ],
                },
                timeout=25.0,
            )
            if resp.status_code == 200:
                content = resp.json()["choices"][0]["message"]["content"]
                parsed = json.loads(content)
                return {
                    "ok": True,
                    "engine": "openai-codex",
                    "component_name": parsed.get("componentName", "CustomMotionWidget"),
                    "summary": parsed.get("summary", "OpenAI Codex 엔진으로 커스텀 컴포넌트를 생성했습니다."),
                    "code": parsed.get("code", ""),
                    "codex_prompt": parsed.get("codexPrompt", prompt),
                }
        except Exception as exc:
            print(f"[MOTION AI STUDIO] OpenAI Codex fallback: {exc}")

    if gemini_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=gemini_key)
            resp = client.models.generate_content(
                model=DEFAULT_GEMINI_MODEL,
                contents=f"Project: {project_title}\nRequest: {prompt}",
                config=types.GenerateContentConfig(
                    system_instruction=sys_instruction,
                    response_mime_type="application/json",
                    temperature=0.4,
                ),
            )
            parsed = json.loads((resp.text or "").strip())
            return {
                "ok": True,
                "engine": "gemini-coder",
                "component_name": parsed.get("componentName", "CustomMotionWidget"),
                "summary": parsed.get(
                    "summary",
                    "OPENAI_API_KEY 미설정 상태여서 Gemini 코드 엔진으로 커스텀 컴포넌트를 생성했습니다.",
                ),
                "code": parsed.get("code", ""),
                "codex_prompt": parsed.get("codexPrompt", prompt),
            }
        except Exception as exc:
            print(f"[MOTION AI STUDIO] Gemini coder fallback: {exc}")

    return {
        "ok": True,
        "engine": "demo-templates",
        "component_name": "InteractiveNeonCard",
        "summary": "데모 코드 템플릿으로 인터랙티브 React + Framer Motion 컴포넌트를 생성했습니다.",
        "code": (
            "import React from 'react';\n"
            "import { motion } from 'framer-motion';\n\n"
            "export const InteractiveNeonCard: React.FC<{ title?: string }> = ({ title = 'MOTION AI' }) => (\n"
            "  <motion.div whileHover={{ scale: 1.04 }} className=\"rounded-2xl border border-violet-500/40 bg-slate-950/80 p-6 text-white\">\n"
            "    <h3 className=\"text-xl font-bold\">{title}</h3>\n"
            "  </motion.div>\n"
            ");\n"
        ),
        "codex_prompt": f"{project_title} 프로젝트에 '{prompt}' 인터랙티브 기능을 React + Three.js로 구현해 줘.",
    }
