import type { ProjectRecord } from '../types/project';

interface ZipEntryInput {
  path: string;
  content: string;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Zero-dependency standard ZIP (store mode) builder producing valid .zip archives
 * compatible with Windows Explorer, macOS Finder, Linux unzip, and VS Code.
 */
function buildZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes = encoder.encode(entry.content);
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Store
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);
    centralParts.push(centralHeader);

    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
    type: 'application/zip',
  });
}

export function buildReactViteProjectZip(project: ProjectRecord): Blob {
  const safeSlug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'motion-ai-site';

  const packageJson = JSON.stringify(
    {
      name: safeSlug,
      private: true,
      version: '1.0.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc --noEmit && vite build',
        preview: 'vite preview --host 0.0.0.0 --port 8080',
      },
      dependencies: {
        'framer-motion': '^11.15.0',
        'lucide-react': '^0.468.0',
        react: '^18.3.1',
        'react-dom': '^18.3.1',
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.0.0',
        '@types/react': '^18.3.1',
        '@types/react-dom': '^18.3.1',
        '@vitejs/plugin-react': '^4.3.4',
        tailwindcss: '^4.0.0',
        typescript: '^5.7.2',
        vite: '^6.0.7',
      },
    },
    null,
    2
  );

  const appTsx = `import { useState } from 'react';
import { motion } from 'framer-motion';
import design from './design.json';

export function App() {
  const [pageId, setPageId] = useState(design.pages[0]?.id ?? 'page-home');
  const [yearly, setYearly] = useState(true);
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const page = design.pages.find((p) => p.id === pageId) ?? design.pages[0];
  const { theme } = design;

  return (
    <div style={{ background: theme.background, color: theme.textPrimary, minHeight: '100vh' }}>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 px-6 py-4 backdrop-blur-xl" style={{ backgroundColor: theme.background + 'cc' }}>
        <strong className="text-sm tracking-wider">{design.meta.title}</strong>
        <nav className="flex gap-4 text-xs text-slate-300">
          {design.pages.map((pg) => (
            <button key={pg.id} onClick={() => setPageId(pg.id)} className={pg.id === page?.id ? 'font-bold text-white' : 'hover:text-white'}>
              {pg.name}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {(page?.sections ?? []).filter((s) => s.visible).map((sec) => (
          <motion.section
            key={sec.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: sec.motion.duration || 0.7 }}
            className="mx-auto max-w-5xl border-b border-white/10 px-6 py-20 text-center"
          >
            <div className="mb-3 text-xs font-semibold tracking-widest" style={{ color: theme.secondaryAccent }}>{sec.eyebrow}</div>
            <h2 className="text-3xl font-bold md:text-5xl">{sec.headline}</h2>
            {sec.subheadline && <p className="mx-auto mt-4 max-w-2xl text-sm" style={{ color: theme.textMuted }}>{sec.subheadline}</p>}

            {sec.type === 'pricing' && (
              <div className="mt-8">
                <button onClick={() => setYearly((v) => !v)} className="mb-6 rounded-full border border-white/20 px-4 py-1.5 text-xs">
                  {yearly ? '연간 결제 (20% 할인 적용 중)' : '월간 결제 보기'}
                </button>
                <div className="grid gap-5 md:grid-cols-3 text-left">
                  {sec.items.map((item) => {
                    const num = Number((item.metric || '0').replace(/[^0-9]/g, ''));
                    const price = num > 0 ? '₩' + (yearly ? Math.round(num * 0.8) : num).toLocaleString('ko-KR') : item.metric;
                    return (
                      <div key={item.id} className="rounded-2xl border border-white/15 p-6" style={{ background: theme.surface }}>
                        <div className="text-xs font-semibold" style={{ color: theme.secondaryAccent }}>{item.tag}</div>
                        <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
                        <div className="mt-3 text-2xl font-bold" style={{ color: theme.primaryAccent }}>{price}</div>
                        <p className="mt-2 text-xs" style={{ color: theme.textMuted }}>{item.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {sec.type === 'faq' && (
              <div className="mx-auto mt-8 max-w-2xl space-y-2 text-left">
                {sec.items.map((item) => (
                  <div key={item.id} className="rounded-xl border border-white/15 p-4" style={{ background: theme.surface }}>
                    <button onClick={() => setOpenFaq(openFaq === item.id ? null : item.id)} className="w-full text-left text-sm font-semibold">
                      {item.title}
                    </button>
                    {openFaq === item.id && <p className="mt-2 text-xs" style={{ color: theme.textMuted }}>{item.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {sec.type === 'contact' && (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="mx-auto mt-8 max-w-xl space-y-3 rounded-2xl border border-white/15 p-6 text-left" style={{ background: theme.surface }}>
                {sent ? (
                  <p className="text-center text-sm font-semibold text-emerald-300">문의가 정상 접수되었습니다!</p>
                ) : (
                  <>
                    <input required placeholder="성함" className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs" />
                    <input required type="email" placeholder="이메일" className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs" />
                    <textarea rows={3} placeholder="문의 내용" className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs" />
                    <button type="submit" className="w-full rounded-lg py-2.5 text-xs font-bold text-white" style={{ background: theme.primaryAccent }}>
                      {sec.ctaLabel || '문의 보내기'}
                    </button>
                  </>
                )}
              </form>
            )}

            {sec.type !== 'pricing' && sec.type !== 'faq' && sec.type !== 'contact' && sec.items.length > 0 && (
              <div className="mt-10 grid gap-5 md:grid-cols-3 text-left">
                {sec.items.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/15 p-5" style={{ background: theme.surface }}>
                    <div className="text-xs font-semibold" style={{ color: theme.secondaryAccent }}>{item.tag}</div>
                    <h3 className="mt-2 text-base font-bold">{item.title}</h3>
                    <p className="mt-1.5 text-xs" style={{ color: theme.textMuted }}>{item.description}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.section>
        ))}
      </main>
    </div>
  );
}
export default App;
`;

  const dockerfile = `FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 8080
RUN sed -i 's/listen       80;/listen       8080;/' /etc/nginx/conf.d/default.conf
CMD ["nginx", "-g", "daemon off;"]
`;

  const codexHandoff = `# CODEX & BLENDER HANDOFF — ${project.name}

이 패키지는 **MOTION AI STUDIO**에서 자동 생성된 React + TypeScript + Vite 프로덕션 프로젝트입니다.

## 빠른 실행
\`\`\`bash
npm install
npm run dev
\`\`\`

## Cloud Run 배포
\`\`\`bash
gcloud run deploy ${safeSlug} --source . --region asia-northeast3 --allow-unauthenticated
\`\`\`

## Codex CLI 확장 지시 예시
\`\`\`text
src/design.json의 테마와 섹션 구조를 유지하면서, blender/scene_builder.py에서 추출한 GLB 모델을 Three.js Hero 섹션에 추가하고 결제 API를 연결해 줘.
\`\`\`
`;

  const files: ZipEntryInput[] = [
    { path: `${safeSlug}/package.json`, content: packageJson },
    {
      path: `${safeSlug}/index.html`,
      content: `<!doctype html><html lang="ko"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /><title>${project.name}</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`,
    },
    {
      path: `${safeSlug}/vite.config.ts`,
      content: `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport tailwindcss from '@tailwindcss/vite';\nexport default defineConfig({ plugins: [react(), tailwindcss()] });\n`,
    },
    {
      path: `${safeSlug}/tsconfig.json`,
      content: JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            lib: ['ES2022', 'DOM', 'DOM.Iterable'],
            module: 'ESNext',
            moduleResolution: 'bundler',
            jsx: 'react-jsx',
            strict: true,
            noEmit: true,
            resolveJsonModule: true,
          },
          include: ['src'],
        },
        null,
        2
      ),
    },
    {
      path: `${safeSlug}/src/main.tsx`,
      content: `import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\nimport './index.css';\ncreateRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);\n`,
    },
    {
      path: `${safeSlug}/src/index.css`,
      content: `@import "tailwindcss";\nbody { margin: 0; font-family: 'Inter', sans-serif; }\n`,
    },
    { path: `${safeSlug}/src/design.json`, content: JSON.stringify(project.design, null, 2) },
    { path: `${safeSlug}/src/App.tsx`, content: appTsx },
    { path: `${safeSlug}/Dockerfile`, content: dockerfile },
    { path: `${safeSlug}/CODEX_HANDOFF.md`, content: codexHandoff },
  ];

  if (project.blenderScript) {
    files.push({
      path: `${safeSlug}/blender/scene_builder.py`,
      content: project.blenderScript,
    });
  }

  return buildZipBlob(files);
}
