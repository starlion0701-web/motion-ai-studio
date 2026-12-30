import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown, Send, CheckCircle2, Sparkles } from 'lucide-react';
import type { DesignSection, DesignTheme } from '../types/designSchema';
import { ConfettiBurst, MagneticButton, TiltCard3D } from '../motion/components';

function formatKrw(raw: string | undefined, yearly: boolean): string {
  if (!raw) return '맞춤 견적';
  const num = Number(raw.replace(/[^0-9]/g, ''));
  if (!Number.isFinite(num) || num <= 0) return raw;
  const finalPrice = yearly ? Math.round(num * 0.8) : num;
  return `₩${finalPrice.toLocaleString('ko-KR')}`;
}

export const PricingSectionBlock: React.FC<{
  section: DesignSection;
  theme: DesignTheme;
  reducedMotion: boolean;
  isCompactViewport: boolean;
  onActionFeedback?: (msg: string) => void;
}> = ({ section, theme, reducedMotion, isCompactViewport, onActionFeedback }) => {
  const [yearly, setYearly] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  return (
    <div className="mt-8 space-y-8">
      {/* 월간 / 연간 결제 토글 */}
      <div className="flex items-center justify-center gap-3">
        <span className={`text-xs font-medium ${!yearly ? 'text-white' : 'text-slate-400'}`}>
          월간 결제
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setYearly((v) => !v);
          }}
          aria-label="월간 연간 결제 전환"
          className="relative h-7 w-13 cursor-pointer rounded-full border border-white/20 p-1 transition-colors"
          style={{ backgroundColor: yearly ? theme.primaryAccent : 'rgba(255,255,255,0.12)' }}
        >
          <span
            className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
              yearly ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
        <span className={`text-xs font-medium ${yearly ? 'text-white' : 'text-slate-400'}`}>
          연간 결제{' '}
          <span
            className="ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-950"
            style={{ backgroundColor: theme.secondaryAccent }}
          >
            20% 할인
          </span>
        </span>
      </div>

      {/* 플랜 카드 */}
      <div
        className={`grid gap-5 ${
          isCompactViewport ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
        }`}
      >
        {section.items.map((plan, idx) => {
          const isFeatured = idx === 1 || Boolean(plan.tag?.includes('추천'));
          const isPicked = selectedPlan === plan.id;
          const bullets = (plan.features ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

          return (
            <TiltCard3D
              key={plan.id}
              maxTilt={8}
              scale={1.015}
              glare
              reducedMotion={reducedMotion}
              className="rounded-2xl"
            >
              <div
                className={`flex h-full flex-col justify-between rounded-2xl border p-6 text-left backdrop-blur-xl transition-all ${
                  isPicked
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : isFeatured
                      ? 'border-violet-400/70 shadow-xl'
                      : 'border-white/12'
                }`}
                style={{
                  background: isFeatured
                    ? `linear-gradient(155deg, ${theme.primaryAccent}28, ${theme.surface}ee)`
                    : `${theme.surface}cc`,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white">{plan.title}</h3>
                    {plan.tag && (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: isFeatured
                            ? theme.primaryAccent
                            : 'rgba(255,255,255,0.08)',
                          color: '#ffffff',
                        }}
                      >
                        {plan.tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs" style={{ color: theme.textMuted }}>
                    {plan.description}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display text-3xl font-bold text-white">
                      {formatKrw(plan.metric, yearly)}
                    </span>
                    <span className="text-xs text-slate-400">/ 월</span>
                  </div>

                  {bullets.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-200">
                      {bullets.map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <Check
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: theme.secondaryAccent }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPlan(plan.id);
                    onActionFeedback?.(
                      `"${plan.title}" (${yearly ? '연간' : '월간'} ${formatKrw(plan.metric, yearly)}) 플랜을 선택했습니다!`
                    );
                  }}
                  className="mt-6 w-full cursor-pointer rounded-xl py-2.5 text-xs font-bold text-white transition-all hover:brightness-110"
                  style={{
                    background: isPicked
                      ? '#10b981'
                      : isFeatured
                        ? `linear-gradient(135deg, ${theme.primaryAccent}, ${theme.secondaryAccent})`
                        : 'rgba(255,255,255,0.09)',
                  }}
                >
                  {isPicked ? '선택 완료 ✓' : `${plan.title} 시작하기`}
                </button>
              </div>
            </TiltCard3D>
          );
        })}
      </div>
    </div>
  );
};

export const FaqAccordionBlock: React.FC<{
  section: DesignSection;
  theme: DesignTheme;
  reducedMotion: boolean;
}> = ({ section, theme, reducedMotion }) => {
  const [openId, setOpenId] = useState<string | null>(section.items[0]?.id ?? null);

  return (
    <div className="mx-auto mt-8 max-w-3xl space-y-2.5 text-left">
      {section.items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-white/12 backdrop-blur-md transition-colors"
            style={{
              backgroundColor: `${theme.surface}cc`,
              borderColor: isOpen ? `${theme.primaryAccent}88` : 'rgba(255,255,255,0.12)',
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenId(isOpen ? null : item.id);
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-display text-sm font-semibold text-white">{item.title}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-300 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div
                    className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed sm:text-sm"
                    style={{ color: theme.textMuted }}
                  >
                    {item.description}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export const ContactBookingBlock: React.FC<{
  section: DesignSection;
  theme: DesignTheme;
  reducedMotion: boolean;
  onActionFeedback?: (msg: string) => void;
}> = ({ section, theme, reducedMotion, onActionFeedback }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('브랜드 웹사이트 제작 문의');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mx-auto mt-8 max-w-2xl rounded-2xl border border-white/15 p-6 text-left backdrop-blur-xl sm:p-8"
      style={{ backgroundColor: `${theme.surface}dd` }}
    >
      {submitted ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            문의 · 예약이 정상적으로 접수되었습니다!
          </h3>
          <p className="mt-2 text-xs text-slate-300">
            {name || '고객'}님 ({email || '이메일 입력됨'}) — 선택하신 [{topic}] 건으로 빠르게 회신드리겠습니다.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName('');
              setEmail('');
              setMessage('');
            }}
            className="mt-5 cursor-pointer rounded-full border border-white/20 px-4 py-2 text-xs text-slate-200 hover:bg-white/10"
          >
            새 문의 작성하기
          </button>
        </div>
      ) : (
        <ConfettiBurst
          particleCount={55}
          colors={[theme.primaryAccent, theme.secondaryAccent, '#ffffff', '#10b981']}
          reducedMotion={reducedMotion}
          className="block w-full"
        >
          {(triggerConfetti) => (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerConfetti();
                setSubmitted(true);
                onActionFeedback?.(`"${name || '방문자'}"님의 문의·예약이 성공적으로 접수되었습니다!`);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">성함 / 담당자명 *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="홍길동"
                    className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">이메일 주소 *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@company.com"
                    className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">문의 / 예약 유형</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                >
                  <option value="브랜드 웹사이트 제작 문의">브랜드 웹사이트 제작 문의</option>
                  <option value="제품 데모 · 상담 예약">제품 데모 · 상담 예약</option>
                  <option value="제휴 · 엔터프라이즈 도입">제휴 · 엔터프라이즈 도입</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">상세 내용</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="원하시는 일정이나 프로젝트 내용을 간단히 적어 주세요..."
                  className="w-full resize-none rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                />
              </div>

              <MagneticButton
                type="submit"
                strength={0.22}
                reducedMotion={reducedMotion}
                className="w-full cursor-pointer rounded-xl py-3 text-xs font-bold text-white shadow-xl"
                style={{
                  background: `linear-gradient(135deg, ${theme.primaryAccent}, ${theme.secondaryAccent})`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{section.ctaLabel || '상담 · 예약 신청하기'}</span>
                <Send className="h-3.5 w-3.5" />
              </MagneticButton>
            </form>
          )}
        </ConfettiBurst>
      )}
    </div>
  );
};
