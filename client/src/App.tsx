import { useEffect, useState } from 'react';
import { useStudioStore } from './store/useStudioStore';
import { StudioTopBar } from './components/common/StudioTopBar';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardView } from './components/dashboard/DashboardView';
import { NewProjectWizard } from './components/wizard/NewProjectWizard';
import { EditorWorkspace } from './components/editor/EditorWorkspace';
import { MotionLibraryView } from './components/motion-lab/MotionLibraryView';
import { BlenderCodexHub } from './components/studio3d/BlenderCodexHub';

export function App() {
  const initialized = useStudioStore((s) => s.initialized);
  const view = useStudioStore((s) => s.view);
  const reducedMotionOverride = useStudioStore((s) => s.reducedMotionOverride);
  const bootstrap = useStudioStore((s) => s.bootstrap);
  const setView = useStudioStore((s) => s.setView);
  const [quickPrompt, setQuickPrompt] = useState('');

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <div
      className={`min-h-screen bg-[#06070c] text-slate-100 ${
        reducedMotionOverride ? 'reduced-motion-forced' : ''
      }`}
    >
      <StudioTopBar />

      {!initialized ? (
        <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center text-xs text-slate-400">
          MOTION AI STUDIO 초기화 중...
        </div>
      ) : (
        <main>
          {view === 'dashboard' && (
            <DashboardView
              onQuickPromptLaunch={(promptText) => {
                setQuickPrompt(promptText);
                setView('new-project');
              }}
            />
          )}
          {view === 'new-project' && <NewProjectWizard initialPrompt={quickPrompt} />}
          {view === 'editor' && <EditorWorkspace />}
          {view === 'studio-3d' && <BlenderCodexHub />}
          {view === 'motion-library' && <MotionLibraryView />}
        </main>
      )}

      <ToastContainer />
    </div>
  );
}

export default App;
