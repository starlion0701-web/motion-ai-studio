# MOTION AI STUDIO

AI 기반 인터랙티브 웹사이트 자동 제작 플랫폼 (React + TypeScript + Vite + Tailwind CSS + Framer Motion + GSAP + Three.js + FastAPI + Gemini AI)

## 주요 기능
- **AI 자동 웹사이트 생성기:** 간편 자동 모드 / 상세 설정, 참고 URL 스타일 분석(3단계 폴백), 멀티모달 이미지 비전 분석, 3페이지 자동 구성
- **모션 라이브러리 22종 전체 라이브:** Three.js 리퀴드 셰이더, 3D 틸트, 마그네틱 버튼, GSAP 마스크 리빌, 스플릿 텍스트, 컨페티, 가로 스크롤, 스크롤 핀, 비디오 스크러빙, 이미지 왜곡 등 22종 모두 독립 컴포넌트 구현 (`prefers-reduced-motion` 대응)
- **비주얼 편집기 + AI 자동 디렉터:** 말로 전체 사이트 수정, 원클릭 6종 분위기 팩, 3종 모션 자동 안무, 캔버스 직접 클릭 편집, 실행 취소/다시 실행(`Ctrl+Z`/`Ctrl+Y`), 섹션 드래그 정렬, 애니메이션 타임라인, 전체화면 미리보기
- **3D · Codex 연동 허브:** 실시간 Three.js / `.glb` 3D 모델 뷰어, Blender 4.x Python(`bpy`) 스크립트 자동 생성, Gemini 고화질 이미지 생성, Codex 커스텀 컴포넌트 코드 생성
- **실전 웹사이트 기능 & 프로덕션 내보내기:** 월/연 요금제 토글, FAQ 아코디언, 문의·예약 폼, 단일 HTML 및 React + Vite + Dockerfile 전체 소스 ZIP 다운로드, 로컬/Supabase 듀얼 저장소

## 로컬 실행
```bash
# Backend
cd server && uvicorn main:app --host 127.0.0.1 --port 8010

# Frontend
cd client && npm install && npm run dev
```

## Cloud Run 배포
```bash
gcloud run deploy motion-ai-studio --source . --region asia-northeast3 --allow-unauthenticated
```
