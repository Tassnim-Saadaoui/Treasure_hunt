import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { soundEngine } from '../../../../lib/audio/soundEngine';
import { DRONE_ACCESS_CODE } from '../../../../data/challenges';

interface DroneAccessCodePuzzleProps {
  isSolved: boolean;
  isLocked: boolean;
  remainingSeconds: number;
  onSolve: () => void;
  onWrongAttempt: (msg: string) => void;
}

export function DroneAccessCodePuzzle({
  isSolved,
  isLocked,
  remainingSeconds,
  onSolve,
  onWrongAttempt,
}: DroneAccessCodePuzzleProps) {
  const [input, setInput]       = useState(isSolved ? DRONE_ACCESS_CODE : '');
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake]       = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLocked || isSolved) return;
    if (input.trim() === DRONE_ACCESS_CODE) {
      soundEngine.play('correct');
      onSolve();
      return;
    }

    soundEngine.play('error');
    setAttempts((n) => n + 1);
    setShake(true);
    setTimeout(() => setShake(false), 500);

    const hint =
      attempts === 0
        ? 'Inspect the delivery parcel’s label in the scene.'
        : attempts === 1
        ? 'The delivery label has the code to release the package.'
        : 'Review the release code printed on the parcel label.';

    onWrongAttempt(hint);
  };

  return (
    <div className="space-y-6">

      <div className="rounded-2xl border border-dashed border-[#00B8FF]/70 bg-[#071A3B]/75 p-5 sm:p-6">
        <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.16em] text-[#00B8FF]">
          Release the package
        </p>

        <p className="text-center text-sm leading-relaxed text-slate-200">
          The soaked package is too heavy for the drone to fly. Enter the code on its label to release the package.
          Then the drone can fly back to ISSATSo.
        </p>
      </div>

      <motion.form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 sm:flex-row"
        animate={shake ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <label htmlFor="drone-access-code-input" className="sr-only">
          Package code
        </label>
        <input
          id="drone-access-code-input"
          type="text"
          inputMode="numeric"
          maxLength={2}
          value={input}
          disabled={isSolved || isLocked}
          onChange={(e) => {
            soundEngine.play('click');
            setInput(e.target.value);
          }}
          placeholder="Enter the package code"
          className="min-h-[48px] flex-1 rounded-xl border border-white/15 bg-[#051029] px-4 font-mono text-lg font-bold text-white placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-slate-400 focus:border-[#00B8FF] focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSolved || isLocked || input.trim() === ''}
          className="min-h-[48px] shrink-0 rounded-xl bg-[#E11D48] px-6 text-sm font-bold text-white transition-colors hover:bg-[#F22555] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSolved
            ? 'Unlocked'
            : isLocked
              ? `Try again in ${remainingSeconds}s`
              : 'Release package'}
        </button>
      </motion.form>
      {isLocked && (
        <p className="text-center text-xs font-semibold text-amber-300" role="status">
          Try again in {remainingSeconds} second{remainingSeconds === 1 ? '' : 's'}.
        </p>
      )}
    </div>
  );
}
