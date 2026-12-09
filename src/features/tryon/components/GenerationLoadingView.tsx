import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { getLoadingMessage } from '@/features/tryon/loadingMessages';

interface GenerationLoadingViewProps {
  teamName?: string;
  teamSlug?: string;
  phase: 'preparing' | 'generating' | 'finishing';
  saved: boolean;
  reconnecting: boolean;
  takingLonger: boolean;
  progress: number;
  startedAt?: number;
}

export function GenerationLoadingView({
  teamName,
  teamSlug,
  phase,
  saved,
  reconnecting,
  takingLonger,
  progress,
  startedAt: suppliedStartTime,
}: GenerationLoadingViewProps) {
  const [mountedAt] = useState(() => Date.now());
  const startedAt = suppliedStartTime ?? mountedAt;
  const [elapsedMs, setElapsedMs] = useState(() => Math.max(0, Date.now() - startedAt));
  const message = getLoadingMessage(teamSlug, elapsedMs);

  useEffect(() => {
    const updateElapsedTime = () => setElapsedMs(Math.max(0, Date.now() - startedAt));
    updateElapsedTime();
    const timer = window.setInterval(updateElapsedTime, 1_000);
    document.addEventListener('visibilitychange', updateElapsedTime);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', updateElapsedTime);
    };
  }, [startedAt]);

  const title = reconnecting ? 'Reconectando...' : phase === 'finishing' ? 'Finalizando...' : 'Preparando sua foto...';
  const phaseLabel = reconnecting ? 'Reconectando' : phase === 'preparing' ? 'Preparando' : phase === 'generating' ? 'Criando' : 'Finalizando';
  const statusMessage = message && reconnecting
    ? 'Reconectando...'
    : takingLonger
      ? 'Esta etapa está levando mais tempo. Continuamos acompanhando sua foto.'
      : saved
        ? 'Sua foto estará disponível quando ficar pronta.'
        : 'Preparando sua experiência...';

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 py-8 safe-bottom">
      <div className="text-center animate-fade-in w-full max-w-md">
        <div aria-hidden="true" data-testid="generation-spinner" className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 sm:mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-white/20" />
          <div className="absolute inset-0 rounded-full border-4 border-white border-t-transparent animate-spin" />
        </div>
        <h2 aria-live="polite" className={`text-xl sm:text-2xl md:text-3xl font-black mb-1 sm:mb-2 ${message ? 'normal-case' : 'uppercase'} transition-all duration-300`}>
          {message?.title ?? title}
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base max-w-xs mx-auto mb-6 sm:mb-8 transition-all duration-300">
          {message ? message.description || '\u00a0' : `Vestindo o manto do ${teamName || 'Time'}`}
        </p>
        <div className="px-2 sm:px-4 mb-6 sm:mb-8">
          <Progress value={progress} aria-label="Preparação da foto"
            aria-valuetext={`${progress}% estimado · ${phaseLabel}`}
            className="h-2 sm:h-3 mb-2" />
          <p className="text-base sm:text-lg font-bold text-white tabular-nums">{progress}%</p>
        </div>
        <div className="glass-card p-3 sm:p-4 rounded-xl border-2 border-border">
          <p aria-live="polite" className="text-xs sm:text-sm font-semibold">
            {message && reconnecting ? 'Reconectando...' : statusMessage}
          </p>
        </div>
      </div>
    </div>
  );
}
