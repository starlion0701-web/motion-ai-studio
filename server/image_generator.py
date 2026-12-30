from __future__ import annotations

import base64
import os
from typing import Any

IMAGE_MODELS = [
    os.getenv("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-lite-image"),
    "gemini-2.5-flash-image",
]


def _get_api_key() -> str | None:
    key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if key and key.strip() and not key.strip().startswith("your_"):
        return key.strip()
    return None


def _build_svg_fallback_data_url(prompt: str, primary: str, secondary: str) -> str:
    safe_title = (prompt[:38] or "MOTION AI STUDIO").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640" viewBox="0 0 1024 640">
  <defs>
    <radialGradient id="g1" cx="28%" cy="28%" r="60%">
      <stop offset="0%" stop-color="{primary}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#06070c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="76%" cy="72%" r="55%">
      <stop offset="0%" stop-color="{secondary}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#06070c" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="640" fill="#070811"/>
  <rect width="1024" height="640" fill="url(#g1)"/>
  <rect width="1024" height="640" fill="url(#g2)"/>
  <g fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5">
    <ellipse cx="512" cy="320" rx="340" ry="130" transform="rotate(-14 512 320)"/>
    <ellipse cx="512" cy="320" rx="250" ry="96" transform="rotate(18 512 320)"/>
    <circle cx="512" cy="320" r="115" stroke="{secondary}" stroke-opacity="0.6"/>
  </g>
  <text x="52" y="575" fill="rgba(255,255,255,0.88)" font-family="sans-serif" font-size="22" font-weight="600">{safe_title}</text>
</svg>"""
    b64 = base64.b64encode(svg.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{b64}"


def generate_studio_image(
    prompt: str,
    style: str = "dark futuristic luxury 3D render, volumetric neon lighting, obsidian glass",
    primary_color: str = "#8b5cf6",
    secondary_color: str = "#38bdf8",
) -> dict[str, Any]:
    """
    Generates a custom hero/showcase image using Gemini native image generation.
    Falls back cleanly to high-craft SVG generative visual when API is offline or rate-limited.
    """
    api_key = _get_api_key()
    enriched_prompt = (
        f"Ultra-clean editorial website hero visual: {prompt}. "
        f"Art direction: {style}, cohesive accent colors {primary_color} and {secondary_color}, "
        "cinematic studio lighting, 8k octane 3D render look, clean composition with no overlaid text or watermarks."
    )

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            for model_name in IMAGE_MODELS:
                try:
                    response = client.models.generate_content(
                        model=model_name,
                        contents=enriched_prompt,
                        config=types.GenerateContentConfig(
                            response_modalities=["IMAGE"],
                        ),
                    )
                    candidates = getattr(response, "candidates", None) or []
                    for cand in candidates:
                        parts = getattr(getattr(cand, "content", None), "parts", None) or []
                        for part in parts:
                            inline = getattr(part, "inline_data", None)
                            if inline and getattr(inline, "data", None):
                                raw_data = inline.data
                                mime = getattr(inline, "mime_type", None) or "image/png"
                                if isinstance(raw_data, bytes):
                                    b64 = base64.b64encode(raw_data).decode("ascii")
                                else:
                                    b64 = str(raw_data)
                                return {
                                    "ok": True,
                                    "source": "gemini-image",
                                    "model": model_name,
                                    "mime_type": mime,
                                    "data_url": f"data:{mime};base64,{b64}",
                                    "message": f"Gemini AI({model_name})로 맞춤 고화질 이미지를 생성했습니다!",
                                }
                except Exception as inner_exc:
                    print(f"[MOTION AI STUDIO] Image model {model_name} failed: {inner_exc}")
                    continue
        except Exception as exc:
            print(f"[MOTION AI STUDIO] Gemini image client error: {exc}")

    return {
        "ok": True,
        "source": "procedural-fallback",
        "model": "studio-svg-engine",
        "mime_type": "image/svg+xml",
        "data_url": _build_svg_fallback_data_url(prompt, primary_color, secondary_color),
        "message": "AI 이미지 API 응답이 지연되어 스튜디오 제너레이티브 비주얼을 자동 생성했습니다.",
    }
