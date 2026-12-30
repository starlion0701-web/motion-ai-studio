# MOTION AI STUDIO — System Architecture & Roadmap

## 1. Platform Vision
MOTION AI STUDIO is an AI-powered interactive website studio that transforms user concepts, brand copy, and uploaded media into live, motion-rich websites powered by a validated Design JSON Compiler, a reusable Motion Registry, and a real-time Visual Editor.

## 2. Folder Structure

```text
motion-ai-studio/
├── docs/
│   └── ARCHITECTURE.md                # Architecture specification & roadmap
├── client/                            # React + TypeScript + Vite + Tailwind + Zustand
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css                  # Dark Futuristic theme tokens & glassmorphism utilities
│       ├── types/
│       │   ├── designSchema.ts        # Validated AI Design JSON schema contracts
│       │   ├── motion.ts              # Motion Registry interfaces & prop descriptors
│       │   └── project.ts             # Project entity, concept brief, asset & editor state
│       ├── data/
│       │   ├── assetStorage.ts        # IndexedDB persistent media store (images/videos)
│       │   ├── projectRepository.ts   # IProjectRepository + LocalStorage adapter (Supabase-ready)
│       │   ├── templates.ts           # Curated interactive starter templates
│       │   └── demoGenerator.ts       # Context-aware Demo Mode AI website compiler
│       ├── compiler/
│       │   ├── designValidator.ts     # Strict JSON validator, whitelist guard & error recovery
│       │   ├── htmlExporter.ts        # Export validated Design JSON to standalone HTML
│       │   └── SiteRenderer.tsx       # Renders validated DesignJSON into live React site
│       ├── motion/
│       │   ├── registry.ts            # Central Motion Registry (22 effects cataloged; 12 live in Phase 1)
│       │   ├── hooks/
│       │   │   ├── useReducedMotionPref.ts
│       │   │   └── useLenisScroll.ts
│       │   └── components/            # 12 independent, props-driven, reduced-motion-safe effects
│       │       ├── LiquidBackground.tsx
│       │       ├── MagneticButton.tsx
│       │       ├── TiltCard3D.tsx
│       │       ├── TextMaskReveal.tsx
│       │       ├── SplitTextMotion.tsx
│       │       ├── StaggeredScroll.tsx
│       │       ├── ControlledParallax.tsx
│       │       ├── InfiniteMarquee.tsx
│       │       ├── CursorContext.tsx
│       │       ├── ConfettiBurst.tsx
│       │       ├── MorphingShapes.tsx
│       │       └── RubberBand.tsx
│       ├── services/
│       │   └── apiClient.ts           # FastAPI client with graceful Demo Mode fallback
│       ├── store/
│       │   └── useStudioStore.ts      # Zustand application & editor state store
│       └── components/
│           ├── common/                # StudioTopBar, StatusBadge, ToastContainer
│           ├── dashboard/             # DashboardView, ProjectCard, TemplateGallery
│           ├── wizard/                # NewProjectWizard, ConceptInputPanel, AssetUploader
│           ├── editor/                # EditorWorkspace, LeftSidebar, LivePreviewStage, RightInspector, TimelineDock, DesignJsonModal
│           └── motion-lab/            # MotionLibraryView (interactive playground)
└── server/                            # Python FastAPI + Gemini API backend (shared ai-class-env)
    ├── main.py                        # /health, /api/generate-design
    ├── design_schema.py               # Pydantic schema mirror
    ├── gemini_generator.py            # GEMINI_API_KEY integration
    ├── requirements.txt
    └── Dockerfile
```

## 3. Data Flow Architecture

```mermaid
flowchart LR
    U[User Concept + Assets] --> GEN[AI Generator / Demo Engine]
    GEN -->|Raw Design JSON| VAL[AI Design Compiler Validator]
    VAL -->|Schema Check + Registry Whitelist + Auto-Recovery| COMP[Validated DesignJSON]
    COMP --> STORE[Zustand Studio Store]
    STORE <--> REPO[IProjectRepository: LocalStorage + IndexedDB]
    REPO -. Phase 2 Swap .-> SUPA[Supabase DB & Storage]
    STORE --> RENDER[SiteRenderer + Motion Registry]
    RENDER --> PREVIEW[Live Preview Stage]
    EDITOR[Visual Editor & Timeline] --> STORE
    STORE --> EXPORT[Standalone HTML Exporter]
```

## 4. Phased Implementation Plan
- **Phase 1 (Current)**: Architecture, Dashboard, New Project + Concept Input + Media Upload, Validated Design Compiler, Motion Registry (12 live components + 10 cataloged), 4-pane Visual Editor + Timeline, HTML Export, Persistence (LocalStorage + IndexedDB), FastAPI + Gemini API foundation with Demo Mode.
- **Phase 2**: Complete remaining 10 Motion Library effects (Page Transition, Sticky Header, Optimistic UI, Easter Egg, Image Distortion GLSL, Scroll Zoom, Horizontal Scroll, Scroll Pinning, Video Scrubbing, Image Trail), Supabase auth/DB/storage adapter, Reference URL scraper & multimodal Gemini vision analysis.
- **Phase 3**: Undo/Redo snapshots, multi-page routing export (React/Vite bundle zip export), collaborative sharing, and one-click deployment.
