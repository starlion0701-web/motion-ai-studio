from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field


class ConceptBriefModel(BaseModel):
    prompt: str = ""
    stylePreset: Literal[
        "dark-futuristic", "cyber-luxury", "spatial-minimal", "neon-editorial"
    ] = "dark-futuristic"
    targetAudience: str = ""
    referenceUrl: str = ""
    headlineIdea: str = ""
    primaryColor: str = "#8b5cf6"
    secondaryColor: str = "#38bdf8"
    motionIntensity: Literal["subtle", "studio", "cinematic"] = "studio"


class AssetMetaModel(BaseModel):
    id: str
    name: str
    kind: Literal["image", "video"] = "image"
    role: str = "hero"


class GenerateDesignRequest(BaseModel):
    project_name: str = Field(..., min_length=1, max_length=120)
    concept: ConceptBriefModel
    assets: list[AssetMetaModel] = Field(default_factory=list)
    image_previews: list[str] = Field(default_factory=list)


class GenerateDesignResponse(BaseModel):
    status: Literal["ok"] = "ok"
    source: Literal["gemini-api", "demo-engine"]
    model: str
    used_vision: bool = False
    used_reference_url: bool = False
    design: dict[str, Any]


class ReviseDesignRequest(BaseModel):
    current_design: dict[str, Any]
    instruction: str = Field(..., min_length=2, max_length=800)
    section_id: str | None = None


class ReviseDesignResponse(BaseModel):
    status: Literal["ok"] = "ok"
    source: Literal["gemini-api", "demo-engine"]
    model: str
    summary: str
    design: dict[str, Any]


class AnalyzeUrlRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=500)


class GenerateImageRequest(BaseModel):
    prompt: str = Field(..., min_length=2, max_length=500)
    style: str = "dark futuristic luxury 3D render, volumetric neon lighting, obsidian glass"
    primary_color: str = "#8b5cf6"
    secondary_color: str = "#38bdf8"


class BlenderScriptRequest(BaseModel):
    prompt: str = Field(..., min_length=2, max_length=500)
    primary_color: str = "#8b5cf6"
    secondary_color: str = "#38bdf8"


class BlenderRenderRequest(BaseModel):
    script: str = Field(..., min_length=20, max_length=30000)


class CodexComponentRequest(BaseModel):
    prompt: str = Field(..., min_length=2, max_length=800)
    project_title: str = "MOTION AI STUDIO"
