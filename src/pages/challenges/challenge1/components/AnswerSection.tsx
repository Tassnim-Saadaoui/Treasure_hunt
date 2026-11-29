import { CircleCheck } from 'lucide-react';

interface AnswerSectionProps {
  value: string;
  isSolved: boolean;
  isUnlocked: boolean;
  isSubmitting: boolean;
  isLocked: boolean;
  remainingSeconds: number;
  error: string | null;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function AnswerSection({
  value,
  isSolved,
  isUnlocked,
  isSubmitting,
  isLocked,
  remainingSeconds,
  error,
  onChange,
  onSubmit,
}: AnswerSectionProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="mt-auto rounded-t-[2rem] bg-gradient-to-b from-white to-[#f2f4ff] px-4 pb-3 pt-4 text-slate-900 shadow-[0_-8px_24px_rgba(179,197,255,0.18)] sm:px-5"
    >
      <label className="sr-only" htmlFor="challenge-keyword">Challenge keyword</label>
      <input
        id="challenge-keyword"
        type="text"
        value={value}
        disabled={isSolved || isLocked}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Enter the keyword..."
        autoComplete="off"
        className="min-h-12 w-full rounded-full border border-[#d6ddff] bg-[#eef1ff] px-4 text-sm text-[#17356c] outline-none placeholder:text-[#5574b1] focus:border-[#5790ff] focus:ring-2 focus:ring-blue-200"
      />
      <button
        type="submit"
        disabled={!isSolved && (!isUnlocked || isSubmitting || isLocked)}
        className="mt-3 flex min-h-[3.6rem] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#fa1235] to-[#d90025] px-5 py-3 text-lg font-bold text-white shadow-[0_8px_20px_rgba(220,0,38,0.24)] transition-transform hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <CircleCheck className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
        {isSolved
          ? 'Return to the map'
          : isSubmitting
            ? 'Checking…'
            : isLocked
              ? `Try again in ${remainingSeconds}s`
              : 'Submit'}
      </button>
      {error && <p className="mt-2 text-center text-sm font-medium text-[#c8102e]" role="alert">{error}</p>}
      {isLocked && (
        <p className="mt-2 text-center text-xs font-semibold text-amber-700" role="status">
          Try again in {remainingSeconds} second{remainingSeconds === 1 ? '' : 's'}.
        </p>
      )}
      <div className="mx-auto mt-4 h-1.5 w-1/2 max-w-36 rounded-full bg-[#2f4f91]" aria-hidden="true" />
    </form>
  );
}
