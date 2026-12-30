from __future__ import annotations

import base64
import json
import os
from typing import Any

from design_schema import GenerateDesignRequest
from url_analyzer import analyze_reference_url

IMPLEMENTED_MOTIONS = [
    "page-transition",
    "staggered-scroll",
    "sticky-header",
    "controlled-parallax",
    "rubber-band",
    "optimistic-ui",
    "magnetic-button",
    "cursor-context",
    "confetti",
    "easter-egg",
    "text-mask-reveal",
    "split-text",
    "image-distortion",
    "scroll-zoom",
    "horizontal-scroll",
    "scroll-pinning",
    "video-scrubbing",
    "tilt-3d",
    "morphing-shapes",
    "infinite-marquee",
    "image-trail",
    "liquid-background",
]

DEFAULT_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")


def get_gemini_api_key() -> str | None:
    key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if key and key.strip() and not key.strip().startswith("your_"):
        return key.strip()
    return None


def _decode_data_url(data_url: str) -> tuple[str, bytes] | None:
    if not data_url.startswith("data:image/") or ";base64," not in data_url:
        return None
    try:
        header, b64 = data_url.split(";base64,", 1)
        mime = header.replace("data:", "").strip()
        raw = base64.b64decode(b64)
        if len(raw) > 2_500_000:
            return None
        return mime, raw
    except Exception:
        return None


def build_fallback_design(req: GenerateDesignRequest) -> dict[str, Any]:
    hero_asset_id = req.assets[0].id if req.assets else None
    showcase_asset_id = req.assets[1].id if len(req.assets) > 1 else hero_asset_id

    headline = (
        req.concept.headlineIdea.strip()
        or f"{req.project_name} — 차세대 인터랙티브 웹 경험"
    )
    subheadline = (
        req.concept.prompt.strip()
        or "AI 디자인 컴파일러가 컨셉과 미디어를 분석해 설계한 프리미엄 인터랙티브 웹사이트입니다."
    )

    return {
        "version": "1.0",
        "meta": {
            "title": req.project_name,
            "tagline": req.concept.targetAudience or "MOTION AI STUDIO 제작",
            "stylePreset": req.concept.stylePreset,
            "generatedBy": "demo-engine",
        },
        "theme": {
            "background": "#06070c",
            "surface": "#101423",
            "deepAccent": "#1b1438",
            "primaryAccent": req.concept.primaryColor or "#8b5cf6",
            "secondaryAccent": req.concept.secondaryColor or "#38bdf8",
            "textPrimary": "#f8fafc",
            "textMuted": "#94a3b8",
            "fontDisplay": "Syne" if req.concept.stylePreset == "neon-editorial" else "Space Grotesk",
            "fontBody": "Inter",
            "glassmorphism": True,
            "borderRadius": "rounded",
        },
        "pages": [
            {
                "id": "page-home",
                "name": "홈",
                "slug": "/",
                "sections": [
                    {
                        "id": "sec-hero",
                        "type": "hero",
                        "name": "히어로 섹션",
                        "visible": True,
                        "layout": "split-right" if hero_asset_id else "centered",
                        "eyebrow": "인터랙티브 스튜디오",
                        "headline": headline,
                        "subheadline": subheadline,
                        "ctaLabel": "인터랙션 체험하기",
                        "ctaSecondaryLabel": "핵심 기능 보기",
                        "assetId": hero_asset_id,
                        "items": [
                            {"id": "hb-1", "title": "60 FPS WebGL", "description": "실시간 3D 셰이더", "tag": "라이브"},
                            {"id": "hb-2", "title": "22종 모션", "description": "검증된 인터랙션", "tag": "엔진"},
                        ],
                        "motion": {
                            "entrance": "text-mask-reveal",
                            "interaction": "magnetic-button",
                            "backgroundEffect": "liquid-background",
                            "duration": 0.9,
                            "delay": 0.05,
                            "intensity": 0.9,
                            "customProps": {"speed": 1.0, "distortion": 0.55},
                        },
                        "paddingY": "spacious",
                    },
                    {
                        "id": "sec-features",
                        "type": "features",
                        "name": "핵심 인터랙션",
                        "visible": True,
                        "layout": "bento-grid",
                        "eyebrow": "핵심 아키텍처",
                        "headline": "정교한 모션과 감각적인 비주얼 설계",
                        "subheadline": "카드 위에 마우스를 올려 3D 입체 틸트와 반사광을 직접 체험해 보세요.",
                        "items": [
                            {"id": "f-1", "title": "3D 틸트 카드", "description": "커서 좌표에 반응하는 원근 회전과 홀로그램 글레어", "tag": "3D", "metric": "60 FPS"},
                            {"id": "f-2", "title": "키네틱 타이포", "description": "GSAP 마스크 리빌과 단어/글자 스플릿 등장 효과", "tag": "타이포", "metric": "0.8초"},
                            {"id": "f-3", "title": "물리 기반 UI", "description": "마그네틱 자석 버튼과 러버밴드 탄성 드래그", "tag": "인터랙션", "metric": "스프링"},
                        ],
                        "motion": {
                            "entrance": "staggered-scroll",
                            "interaction": "tilt-3d",
                            "backgroundEffect": "morphing-shapes",
                            "duration": 0.75,
                            "delay": 0.2,
                            "intensity": 0.85,
                            "customProps": {"maxTilt": 14, "glare": True},
                        },
                        "paddingY": "normal",
                    },
                    {
                        "id": "sec-showcase",
                        "type": "showcase",
                        "name": "미디어 쇼케이스",
                        "visible": True,
                        "layout": "split-left",
                        "eyebrow": "시각 쇼케이스",
                        "headline": "입체감 있는 미디어 스토리텔링",
                        "subheadline": "업로드된 이미지와 러버밴드 탄성 드래그를 실시간 미리보기로 체험합니다.",
                        "assetId": showcase_asset_id,
                        "items": [],
                        "motion": {
                            "entrance": "controlled-parallax",
                            "interaction": "rubber-band",
                            "backgroundEffect": "none",
                            "duration": 0.8,
                            "delay": 0.3,
                            "intensity": 0.9,
                            "customProps": {"depth": 36},
                        },
                        "paddingY": "normal",
                    },
                    {
                        "id": "sec-cta",
                        "type": "cta",
                        "name": "축하 런칭 CTA",
                        "visible": True,
                        "layout": "centered",
                        "eyebrow": "지금 시작하기",
                        "headline": f"{req.project_name} 웹사이트를 지금 런칭하세요",
                        "subheadline": "버튼을 클릭하면 네온 컨페티 폭죽 인터랙션이 즉시 실행됩니다.",
                        "ctaLabel": "축하 폭죽 실행",
                        "items": [],
                        "motion": {
                            "entrance": "split-text",
                            "interaction": "confetti",
                            "backgroundEffect": "morphing-shapes",
                            "duration": 0.8,
                            "delay": 0.4,
                            "intensity": 1.0,
                            "customProps": {"particleCount": 60},
                        },
                        "paddingY": "normal",
                    },
                ],
            }
        ],
        "globalMotion": {
            "smoothScroll": True,
            "cursorContext": True,
            "intensity": req.concept.motionIntensity,
        },
        "responsive": {
            "mobileStack": True,
            "reduceParallaxOnMobile": True,
            "hideCustomCursorOnTouch": True,
        },
    }


def generate_design_with_gemini(
    req: GenerateDesignRequest,
) -> tuple[dict[str, Any], str, str, bool, bool]:
    """
    Calls Gemini API with optional Reference URL context & multimodal uploaded image previews.
    Returns: (design_dict, source, model_name, used_vision, used_reference_url)
    """
    api_key = get_gemini_api_key()
    if not api_key:
        return build_fallback_design(req), "demo-engine", "demo-compiler-v1", False, False

    ref_context: dict[str, Any] | None = None
    used_ref = False
    if req.concept.referenceUrl.strip():
        analyzed = analyze_reference_url(req.concept.referenceUrl)
        if analyzed.get("ok"):
            ref_context = analyzed
            used_ref = True

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        asset_summary = [a.model_dump() for a in req.assets]

        system_prompt = (
            "You are the MOTION AI STUDIO Design Compiler. Return ONLY valid JSON matching the exact "
            "DesignJSON v1.0 schema. Write natural, compelling KOREAN (한국어) headlines, subheadlines, "
            "section names, eyebrows, CTA labels, and item descriptions unless the user explicitly requested English. "
            "Allowed section types: hero, marquee, features, showcase, stats, gallery, scene3d, pricing, faq, contact, cta. "
            "Build a COMPLETE, rich multi-page website with 3 pages: Home ('/'), Pricing & FAQ ('/pricing'), Contact ('/contact'). "
            "On Home, include rich functional sections: hero, marquee or features, scene3d (interactive 3D viewer with scene3d.preset), pricing (with numeric monthly price in metric like '29000' and comma-separated Korean features), faq, and contact. "
            f"Allowed motion IDs ONLY: {', '.join(IMPLEMENTED_MOTIONS)}. "
            "Allowed backgroundEffect: liquid-background, morphing-shapes, none. "
            "If uploaded images are attached, reflect their color palette and visual mood in the theme and copy. "
            "Preserve assetId bindings for uploaded assets when available."
        )

        payload_text = json.dumps(
            {
                "project_name": req.project_name,
                "concept": req.concept.model_dump(),
                "reference_url_analysis": ref_context,
                "assets": asset_summary,
                "schema_example": build_fallback_design(req),
            },
            ensure_ascii=False,
        )

        contents: list[Any] = [payload_text]
        used_vision = False
        for img_url in req.image_previews[:2]:
            decoded = _decode_data_url(img_url)
            if decoded:
                mime, raw_bytes = decoded
                contents.append(types.Part.from_bytes(data=raw_bytes, mime_type=mime))
                used_vision = True

        response = client.models.generate_content(
            model=DEFAULT_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                temperature=0.7,
            ),
        )
        raw_text = (response.text or "").strip()
        parsed = json.loads(raw_text)
        if isinstance(parsed, dict) and "pages" in parsed:
            parsed.setdefault("meta", {})["generatedBy"] = "gemini-api"
            return parsed, "gemini-api", DEFAULT_MODEL, used_vision, used_ref
    except Exception as exc:
        print(f"[MOTION AI STUDIO] Gemini fallback triggered: {exc}")

    return build_fallback_design(req), "demo-engine", "demo-compiler-v1", False, used_ref


def revise_design_with_gemini(
    current_design: dict[str, Any],
    instruction: str,
    section_id: str | None = None,
) -> tuple[dict[str, Any], str, str, str]:
    """
    AI Auto-Director endpoint: takes an existing DesignJSON and a natural Korean instruction,
    and automatically revises the entire website (or a single target section) in one shot.
    Returns: (updated_design, source, model_name, korean_summary)
    """
    api_key = get_gemini_api_key()
    if not api_key:
        return (
            current_design,
            "demo-engine",
            "demo-compiler-v1",
            "API 키가 없어 로컬 AI 자동 리디자인 규칙을 적용합니다.",
        )

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=api_key)
        scope_rule = (
            f"Focus primarily on upgrading ONLY section id '{section_id}' (its headline, subheadline, eyebrow, ctaLabel, items, layout, and motion) while keeping all other sections intact."
            if section_id
            else "You may upgrade the whole site: theme colors, fontDisplay, section layouts, Korean copy, motion choreography, and add/refine sections (like testimonials, pricing, stats, marquee) if requested."
        )

        system_prompt = (
            "You are the AI Creative Director inside MOTION AI STUDIO helping a non-designer user.\n"
            "Apply the user's natural Korean request cleanly and decisively.\n"
            f"{scope_rule}\n"
            "Return ONLY valid JSON with two keys:\n"
            '  "summary": a friendly 1-sentence Korean summary of what you improved,\n'
            '  "design": the complete updated DesignJSON v1.0 object.\n'
            "CRITICAL RULES:\n"
            "- Preserve all existing assetId values so uploaded user images/videos remain linked.\n"
            "- Allowed section types: hero, marquee, features, showcase, stats, gallery, cta.\n"
            f"- Allowed motion IDs ONLY: {', '.join(IMPLEMENTED_MOTIONS)}.\n"
            "- Allowed backgroundEffect: liquid-background, morphing-shapes, none.\n"
            "- Write crisp, persuasive KOREAN copy."
        )

        user_payload = json.dumps(
            {
                "instruction": instruction,
                "target_section_id": section_id,
                "current_design": current_design,
            },
            ensure_ascii=False,
        )

        response = client.models.generate_content(
            model=DEFAULT_MODEL,
            contents=user_payload,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                temperature=0.65,
            ),
        )
        parsed = json.loads((response.text or "").strip())
        if isinstance(parsed, dict) and isinstance(parsed.get("design"), dict) and "pages" in parsed["design"]:
            summary = str(parsed.get("summary") or "AI가 요청하신 방향에 맞춰 웹사이트 디자인을 자동 개선했습니다.")
            return parsed["design"], "gemini-api", DEFAULT_MODEL, summary
    except Exception as exc:
        print(f"[MOTION AI STUDIO] AI revise fallback triggered: {exc}")

    return (
        current_design,
        "demo-engine",
        "demo-compiler-v1",
        "로컬 자동 디렉터 엔진으로 스타일과 모션을 조정했습니다.",
    )

