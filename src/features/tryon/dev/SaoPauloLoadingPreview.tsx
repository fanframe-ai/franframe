import { useEffect, useState } from 'react';
import { GenerationLoadingView } from '@/features/tryon/components/GenerationLoadingView';

export default function SaoPauloLoadingPreview() {
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [progress, setProgress] = useState(5);

  useEffect(() => {
    const timer = window.setInterval(() => setProgress(value => Math.min(99, value + 1)), 1_500);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  const restartPreview = () => {
    setStartedAt(Date.now());
    setProgress(5);
  };

  return (
    <>
      <GenerationLoadingView
        teamName="São Paulo"
        teamSlug="saopaulo-sp7k2x"
        phase="generating"
        saved
        reconnecting={false}
        takingLonger={false}
        progress={progress}
        startedAt={startedAt}
      />
      <div className="fixed inset-x-3 top-3 z-50 flex items-center justify-between gap-3 rounded-lg border border-white/20 bg-black/80 px-3 py-2 text-xs text-white shadow-lg sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:gap-5 sm:px-4 sm:text-sm">
        <span data-testid="local-preview-badge">PRÉVIA LOCAL · sem geração ou créditos</span>
        <button type="button" onClick={restartPreview} className="shrink-0 underline underline-offset-2 hover:text-white/75">
          Reiniciar
        </button>
      </div>
    </>
  );
}
