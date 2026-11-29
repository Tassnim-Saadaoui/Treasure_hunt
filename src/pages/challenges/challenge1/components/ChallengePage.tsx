import { useCallback, useState } from 'react';
import { soundEngine } from '../../../../lib/audio/soundEngine';
import { PlayerAuthError, submitChallenge1Answer } from '../../../../infrastructure/persistence/PlayerAuthClient';
import type { ChallengePageProps } from '../../types';
import { AnswerSection } from './AnswerSection';
import { ChallengeHeader } from './ChallengeHeader';
import { HintButton } from './HintButton';
import { HintModal } from './HintModal';
import { QRCodeScanner } from './QRCodeScanner';
import { SituationCard } from './SituationCard';
import { ChallengeSuccessOverlay } from '../../components/ChallengeSuccessOverlay';
import { useAnswerCooldown } from '../../hooks/useAnswerCooldown';

const hint = 'Look for the power outlet within 3 meters of the main entrance.';

export function ChallengePage({
  completedIds,
  isUnlocked,
  onComplete,
  onVoyageToMap,
}: ChallengePageProps) {
  const isSolved = completedIds.includes(1);
  const { isLocked, remainingSeconds, startCooldown } = useAnswerCooldown('qr-keyword');
  const [answer, setAnswer] = useState('');
  const [isHintOpen, setIsHintOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDetected = useCallback((value: string) => {
    setAnswer(value);
    setError(null);
    setIsScannerOpen(false);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (isSolved) {
      onVoyageToMap(1);
      return;
    }
    if (isLocked || isSubmitting) return;
    if (!isUnlocked) {
      setError('This challenge is still locked.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const isCorrect = await submitChallenge1Answer(answer);
      soundEngine.play(isCorrect ? 'correct' : 'error');
      if (isCorrect) {
        onComplete(1);
        setIsSuccessOpen(true);
      } else {
        setError('Incorrect answer.');
        startCooldown();
      }
    } catch (submitError) {
      soundEngine.play('error');
      setError(
        submitError instanceof PlayerAuthError
          ? submitError.message
          : 'Could not check the answer. Please try again.'
      );
      return;
    } finally {
      setIsSubmitting(false);
    }

  }, [answer, isLocked, isSolved, isSubmitting, isUnlocked, onComplete, onVoyageToMap, startCooldown]);

  return (
    <>
      <section className="relative mx-auto flex min-h-[calc(100svh-6.5rem)] w-full max-w-[430px] flex-col overflow-hidden rounded-[2rem] border border-[#0758b5] bg-[radial-gradient(ellipse_at_50%_25%,#09265a_0%,#041433_52%,#03102c_100%)] px-4 pb-3 shadow-[0_0_36px_rgba(0,85,210,0.25)] sm:px-5">
        <div className="pointer-events-none absolute -left-20 -top-20 h-40 w-64 -rotate-12 rounded-[50%] bg-gradient-to-br from-[#ed1238]/70 to-transparent blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-16 h-40 w-64 rotate-[-15deg] rounded-[50%] bg-gradient-to-tl from-[#ed1238]/60 to-transparent blur-2xl" />
        <div className="relative z-10 flex min-h-[inherit] flex-1 flex-col">
          <ChallengeHeader />
          <main className="flex flex-col gap-3">
            <SituationCard />
            <QRCodeScanner
              isOpen={isScannerOpen}
              onOpen={() => setIsScannerOpen(true)}
              onClose={() => setIsScannerOpen(false)}
              onDetected={handleDetected}
            />
            <HintButton onClick={() => setIsHintOpen(true)} />
            <HintModal isOpen={isHintOpen} hint={hint} onClose={() => setIsHintOpen(false)} />
          </main>
          <div className="mt-auto pt-4">
            <AnswerSection
              value={answer}
              isSolved={isSolved}
              isUnlocked={isUnlocked}
              isSubmitting={isSubmitting}
              isLocked={isLocked}
              remainingSeconds={remainingSeconds}
              error={error}
              onChange={(value) => {
                setAnswer(value);
                setError(null);
              }}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </section>
      <ChallengeSuccessOverlay
        isOpen={isSuccessOpen}
        title="Drone flight log unlocked!"
        message="The QR code opens the drone’s flight log. Gérard’s video is still saved on the drone. Find out why the drone stopped, then bring it back to ISSATSo to upload the video."
        clue="Hello"
        onContinue={() => onVoyageToMap(1)}
      />
    </>
  );
}
