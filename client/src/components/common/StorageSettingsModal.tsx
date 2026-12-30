import React, { useState } from 'react';
import {
  X,
  Database,
  HardDrive,
  CheckCircle2,
  AlertCircle,
  Copy,
  RefreshCw,
  CloudUpload,
} from 'lucide-react';
import {
  SUPABASE_SETUP_SQL,
  testSupabaseConnection,
} from '../../data/supabaseRepository';
import { useStudioStore } from '../../store/useStudioStore';

interface StorageSettingsModalProps {
  onClose: () => void;
}

export const StorageSettingsModal: React.FC<StorageSettingsModalProps> = ({ onClose }) => {
  const supabaseConfig = useStudioStore((s) => s.supabaseConfig);
  const updateSupabaseConfig = useStudioStore((s) => s.updateSupabaseConfig);
  const syncProjectsToSupabase = useStudioStore((s) => s.syncProjectsToSupabase);
  const pushToast = useStudioStore((s) => s.pushToast);

  const [url, setUrl] = useState(supabaseConfig.url);
  const [anonKey, setAnonKey] = useState(supabaseConfig.anonKey);
  const [enabled, setEnabled] = useState(supabaseConfig.enabled);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    const res = await testSupabaseConnection(url, anonKey);
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = async () => {
    if (enabled && (!url.trim() || !anonKey.trim())) {
      setTestResult({
        ok: false,
        message: 'Supabase 연동을 켜려면 프로젝트 URL과 Anon Key를 입력해 주세요.',
      });
      return;
    }
    await updateSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
      enabled,
    });
    onClose();
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      setCopiedSql(true);
      pushToast('info', 'Supabase 테이블 생성 SQL을 클립보드에 복사했습니다.');
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      pushToast('warning', '복사에 실패했습니다. 아래 SQL을 직접 선택해 복사해 주세요.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="glass-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-sm font-bold text-white">
              데이터 저장소 설정 (로컬 / Supabase 클라우드)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-5 text-xs">
          {/* Mode selector */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setEnabled(false)}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                !enabled
                  ? 'border-violet-400 bg-violet-500/15'
                  : 'border-white/10 bg-black/35 hover:border-white/25'
              }`}
            >
              <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
              <div>
                <div className="font-bold text-white">로컬 브라우저 저장소 (기본)</div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  별도 설정 없이 LocalStorage + IndexedDB에 즉시 영구 저장됩니다.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setEnabled(true)}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                enabled
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-white/10 bg-black/35 hover:border-white/25'
              }`}
            >
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <div>
                <div className="font-bold text-white">Supabase 클라우드 동기화</div>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  로컬 저장과 동시에 Supabase DB(`motion_projects`)에 자동 미러링합니다.
                </p>
              </div>
            </button>
          </div>

          {/* Supabase Credentials */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="font-semibold text-sky-300">Supabase 연결 정보</div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">
                Supabase Project URL (`VITE_SUPABASE_URL`)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-project-id.supabase.co"
                className="w-full rounded-lg border border-white/12 bg-black/55 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">
                Supabase Anon Public Key (`VITE_SUPABASE_ANON_KEY`)
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full rounded-lg border border-white/12 bg-black/55 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={testing}
                onClick={() => void handleTest()}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-[11px] font-medium text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
                <span>연결 테스트</span>
              </button>

              {supabaseConfig.enabled && (
                <button
                  type="button"
                  onClick={() => void syncProjectsToSupabase()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25"
                >
                  <CloudUpload className="h-3.5 w-3.5" />
                  <span>현재 로컬 프로젝트 전체 동기화</span>
                </button>
              )}
            </div>

            {testResult && (
              <div
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] ${
                  testResult.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* SQL Setup Script */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-violet-300">
                Supabase 테이블 생성 SQL (`supabase/schema.sql`)
              </span>
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="flex cursor-pointer items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
              >
                <Copy className="h-3 w-3" />
                <span>{copiedSql ? '복사됨!' : 'SQL 복사'}</span>
              </button>
            </div>
            <pre className="font-mono-code max-h-36 overflow-auto rounded-lg bg-[#05070e] p-3 text-[10px] leading-relaxed text-sky-100">
              {SUPABASE_SETUP_SQL}
            </pre>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-white/10 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-white/15 px-4 py-2 text-xs text-slate-300 hover:bg-white/5"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2 text-xs font-semibold text-white hover:brightness-110"
          >
            설정 저장
          </button>
        </div>
      </div>
    </div>
  );
};
