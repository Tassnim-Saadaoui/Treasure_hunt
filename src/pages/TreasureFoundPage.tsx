import { Trophy } from 'lucide-react';

interface TreasureFoundPageProps {
  winnerName: string;
}

export function TreasureFoundPage({ winnerName }: TreasureFoundPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#051029] p-6 text-center text-slate-100">
      <section
        role="status"
        className="w-full max-w-xl rounded-3xl border border-[#F5C542]/50 bg-[#0A1B42] p-8 shadow-[0_0_40px_rgba(245,197,66,0.12)] sm:p-12"
      >
        <Trophy className="mx-auto mb-4 h-14 w-14 text-[#F5C542]" aria-hidden="true" />
        <h1 className="font-display text-3xl font-black text-[#F5C542] sm:text-5xl">
          The treasure has been found!
        </h1>
        <p className="mt-6 text-lg text-white sm:text-xl">
          Congratulations to <span className="font-bold text-[#F5C542]">{winnerName}</span>.
        </p>
        <p className="mt-3 text-base text-slate-300 sm:text-lg">
          The hunt is over. Thank you for playing!
        </p>
      </section>
    </main>
  );
}
