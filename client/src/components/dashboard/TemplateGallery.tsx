import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { STUDIO_TEMPLATES, type StudioTemplate } from '../../data/templates';
import { TiltCard3D } from '../../motion/components';

interface TemplateGalleryProps {
  reducedMotion: boolean;
  onUseTemplate: (template: StudioTemplate) => void;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  reducedMotion,
  onUseTemplate,
}) => {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {STUDIO_TEMPLATES.map((tpl) => (
        <TiltCard3D
          key={tpl.id}
          maxTilt={8}
          scale={1.015}
          glare
          reducedMotion={reducedMotion}
          className="rounded-2xl"
        >
          <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5">
            <div>
              <div
                className="mb-4 flex h-28 flex-col justify-between rounded-xl border border-white/10 p-3.5"
                style={{
                  background: `linear-gradient(135deg, ${tpl.accentGradient[0]}35, ${tpl.accentGradient[1]}25, #0a0c16)`,
                }}
              >
                <span className="font-mono-code w-fit rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] tracking-widest text-white/90 uppercase">
                  {tpl.category}
                </span>
                <div className="font-display text-sm font-bold text-white">{tpl.name}</div>
              </div>

              <p className="text-xs leading-relaxed text-slate-300/90">{tpl.description}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {tpl.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-300"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUseTemplate(tpl)}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/15 py-2.5 text-xs font-semibold text-violet-100 transition-all hover:border-violet-400/70 hover:bg-violet-500/30"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>이 템플릿으로 바로 제작</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </TiltCard3D>
      ))}
    </div>
  );
};
