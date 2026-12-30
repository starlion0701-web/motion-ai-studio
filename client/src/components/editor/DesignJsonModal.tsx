import React, { useMemo, useState } from 'react';
import { X, CheckCircle2, AlertTriangle, ShieldAlert, Code2, Play } from 'lucide-react';
import type { DesignJSON } from '../../types/designSchema';
import { validateDesignJSON } from '../../compiler/designValidator';

interface DesignJsonModalProps {
  design: DesignJSON;
  onClose: () => void;
  onApply: (rawJson: string) => Promise<void>;
}

export const DesignJsonModal: React.FC<DesignJsonModalProps> = ({
  design,
  onClose,
  onApply,
}) => {
  const [text, setText] = useState(() => JSON.stringify(design, null, 2));
  const validation = useMemo(() => validateDesignJSON(text), [text]);

  const injectInvalidTest = () => {
    try {
      const parsed = JSON.parse(text);
      if (parsed?.pages?.[0]?.sections?.[0]?.motion) {
        parsed.pages[0].sections[0].motion.entrance = 'unregistered-magic-fx';
        parsed.pages[0].sections.push({
          id: 'bad-widget',
          type: 'unsupported-script-injection',
          headline: '차단되어야 할 잘못된 컴포넌트',
        });
      }
      setText(JSON.stringify(parsed, null, 2));
    } catch {
      // ignore if user broke JSON manually
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="glass-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-sm font-bold text-white">
              AI 디자인 컴파일러 · JSON 스키마 검증기
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={injectInvalidTest}
              className="cursor-pointer rounded-lg border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/20"
            >
              오류 차단 테스트 주입
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
          <div className="flex flex-col border-b border-white/10 md:col-span-7 md:border-r md:border-b-0">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="font-mono-code h-full min-h-[340px] w-full flex-1 resize-none bg-[#070911] p-4 text-[11px] leading-relaxed text-sky-100 focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between overflow-y-auto p-4 md:col-span-5">
            <div className="space-y-3">
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                  validation.valid
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                {validation.valid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-amber-400" />
                )}
                <span>
                  {validation.valid
                    ? '스키마 검증 통과 (오류 0건)'
                    : `오류 ${validation.errors.length}건 감지 · 안전 복구 준비됨`}
                </span>
              </div>

              {validation.errors.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-rose-300">차단 및 자동 복구 내역</div>
                  {validation.errors.map((err, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5 text-[11px] text-rose-100"
                    >
                      <div className="font-mono-code text-[10px] text-rose-300">{err.path}</div>
                      <div className="mt-0.5">{err.message}</div>
                      {err.recoveredWith && (
                        <div className="mt-1 text-[10px] text-emerald-300">
                          → 복구 전략: {err.recoveredWith}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {validation.warnings.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-amber-300">주의 항목</div>
                  {validation.warnings.map((w, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[11px] text-amber-100"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{w.message}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-[11px] text-slate-300">
                <div className="mb-1 text-[10px] font-semibold text-slate-400">컴파일 결과 요약</div>
                <div>페이지 수: {validation.compiledDesign.pages.length}개</div>
                <div>
                  유효 섹션 수:{' '}
                  {validation.compiledDesign.pages.reduce((sum, p) => sum + p.sections.length, 0)}개
                </div>
                <div>메인 포인트 색: {validation.compiledDesign.theme.primaryAccent}</div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 cursor-pointer rounded-xl border border-white/15 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  void onApply(text).then(() => onClose());
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 py-2.5 text-xs font-semibold text-white hover:brightness-110"
              >
                <Play className="h-3.5 w-3.5" />
                <span>검증 후 캔버스 적용</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
