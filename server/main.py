from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from blender_codex_bridge import (
    generate_blender_script,
    generate_codex_component,
    get_integrations_status,
    render_blender_glb,
)
from design_schema import (
    AnalyzeUrlRequest,
    BlenderRenderRequest,
    BlenderScriptRequest,
    CodexComponentRequest,
    GenerateDesignRequest,
    GenerateDesignResponse,
    GenerateImageRequest,
    ReviseDesignRequest,
    ReviseDesignResponse,
)
from gemini_generator import (
    DEFAULT_MODEL,
    generate_design_with_gemini,
    get_gemini_api_key,
    revise_design_with_gemini,
)
from image_generator import generate_studio_image
from url_analyzer import analyze_reference_url

# Load root workspace .env locally when present (in Cloud Run, env vars are injected directly)
_resolved_parents = Path(__file__).resolve().parents
ROOT_ENV = (_resolved_parents[2] / ".env") if len(_resolved_parents) > 2 else Path(".env")
if ROOT_ENV.exists():
    load_dotenv(ROOT_ENV)
else:
    load_dotenv()

app = FastAPI(
    title="MOTION AI STUDIO API",
    version="0.3.0",
    description="AI Design Compiler, Auto-Director, Image Generator, Codex + Blender 3D Bridge",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "https://script.google.com",
        "https://script.googleusercontent.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, object]:
    gemini_ready = bool(get_gemini_api_key())
    return {
        "status": "ok",
        "service": "motion-ai-studio-api",
        "version": "0.3.0",
        "gemini_configured": gemini_ready,
        "mode": "live" if gemini_ready else "demo",
        "model": DEFAULT_MODEL if gemini_ready else "demo-compiler-v1",
    }


@app.get("/api/integrations/status")
def integrations_status() -> dict[str, object]:
    return get_integrations_status()


@app.post("/api/analyze-url")
def analyze_url(req: AnalyzeUrlRequest) -> dict[str, object]:
    return analyze_reference_url(req.url)


@app.post("/api/generate-image")
def generate_image(req: GenerateImageRequest) -> dict[str, object]:
    return generate_studio_image(
        prompt=req.prompt,
        style=req.style,
        primary_color=req.primary_color,
        secondary_color=req.secondary_color,
    )


@app.post("/api/blender/generate-script")
def blender_generate_script(req: BlenderScriptRequest) -> dict[str, object]:
    return generate_blender_script(
        prompt=req.prompt,
        primary_color=req.primary_color,
        secondary_color=req.secondary_color,
    )


@app.post("/api/blender/render-glb")
def blender_render_glb(req: BlenderRenderRequest) -> dict[str, object]:
    return render_blender_glb(req.script)


@app.post("/api/codex/generate-code")
def codex_generate_code(req: CodexComponentRequest) -> dict[str, object]:
    return generate_codex_component(req.prompt, req.project_title)


@app.post("/api/generate-design", response_model=GenerateDesignResponse)
def generate_design(req: GenerateDesignRequest) -> GenerateDesignResponse:
    design, source, model, used_vision, used_ref = generate_design_with_gemini(req)
    return GenerateDesignResponse(
        status="ok",
        source=source,  # type: ignore[arg-type]
        model=model,
        used_vision=used_vision,
        used_reference_url=used_ref,
        design=design,
    )


@app.post("/api/revise-design", response_model=ReviseDesignResponse)
def revise_design(req: ReviseDesignRequest) -> ReviseDesignResponse:
    design, source, model, summary = revise_design_with_gemini(
        req.current_design,
        req.instruction,
        req.section_id,
    )
    return ReviseDesignResponse(
        status="ok",
        source=source,  # type: ignore[arg-type]
        model=model,
        summary=summary,
        design=design,
    )


# ---------------------------------------------------------------------------
# Static Frontend Serving (Production / Cloud Run)
# ---------------------------------------------------------------------------
STATIC_CANDIDATES = [
    Path(__file__).resolve().parent / "static",
    Path(__file__).resolve().parent.parent / "client" / "dist",
]
STATIC_DIR = next(
    (p for p in STATIC_CANDIDATES if p.is_dir() and (p / "index.html").is_file()),
    None,
)

if STATIC_DIR is not None:
    assets_dir = STATIC_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/", include_in_schema=False)
    async def serve_root() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "health":
            return JSONResponse({"detail": "Not Found"}, status_code=404)
        candidate = STATIC_DIR / full_path
        if candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(STATIC_DIR / "index.html")


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8080"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)
