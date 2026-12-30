import React, { useEffect, useRef, useState } from 'react';
import { Film } from 'lucide-react';

export interface VideoScrubbingProps {
  videoSrc?: string;
  accentColor?: string;
  secondaryColor?: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Motion #17: Video Scrubbing
 * Scrubs an uploaded video frame-by-frame OR renders a live procedural 3D-ring motion film canvas
 * driven by scroll position and interactive scrubber control.
 */
export const VideoScrubbing: React.FC<VideoScrubbingProps> = ({
  videoSrc,
  accentColor = '#8b5cf6',
  secondaryColor = '#38bdf8',
  reducedMotion = false,
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0.32);

  // Sync real uploaded video currentTime when scrubbing
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    vid.currentTime = progress * vid.duration;
  }, [progress, videoSrc]);

  // Procedural kinetic canvas frame renderer when no video file is uploaded
  useEffect(() => {
    if (videoSrc) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#070811';
    ctx.fillRect(0, 0, w, h);

    const cx = w * (0.28 + progress * 0.44);
    const cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, 190);
    g.addColorStop(0, accentColor);
    g.addColorStop(0.55, `${secondaryColor}66`);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    const ringCount = 6;
    for (let i = 0; i < ringCount; i++) {
      const r = 28 + i * 24 + progress * 26;
      const angle = progress * Math.PI * 2 + i * 0.35;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, r * 1.4, r * 0.55, angle * 0.35, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 13px monospace';
    ctx.fillText(`FRAME ${Math.round(progress * 120).toString().padStart(3, '0')} / 120`, 20, 28);
  }, [progress, videoSrc, accentColor, secondaryColor]);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-white/15 bg-black">
        {videoSrc ? (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : (
          <canvas ref={canvasRef} width={640} height={240} className="h-full w-full object-cover" />
        )}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1 text-[10px] font-medium text-sky-200 backdrop-blur-md">
          <Film className="h-3 w-3" />
          <span>{videoSrc ? '업로드 비디오 프레임 스크러빙' : '시네마틱 타임라인 프레임 스크러빙'}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2">
        <span className="font-mono-code text-[10px] text-slate-400">SCRUB</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          disabled={reducedMotion}
          value={progress}
          onChange={(e) => setProgress(Number(e.target.value))}
          aria-label="비디오 프레임 스크러빙 슬라이더"
          className="flex-1 accent-sky-400"
        />
        <span className="font-mono-code w-10 text-right text-[11px] text-sky-300">
          {Math.round(progress * 100)}%
        </span>
      </div>
    </div>
  );
};
