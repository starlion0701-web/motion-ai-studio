# Stage 1: Build React + TypeScript + Vite + Three.js Frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /build/client
COPY client/package.json client/package-lock.json* ./
RUN npm ci || npm install
COPY client/ ./
RUN npm run build

# Stage 2: Python FastAPI runtime serving AI/3D API + built SPA frontend
FROM python:3.12-slim
WORKDIR /app

COPY server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY server/main.py server/design_schema.py server/gemini_generator.py server/url_analyzer.py server/image_generator.py server/blender_codex_bridge.py ./
COPY --from=frontend-builder /build/client/dist ./static

ENV PORT=8080
EXPOSE 8080

CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
