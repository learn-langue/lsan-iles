import type { ReactNode } from 'react';

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2.5 w-full overflow-hidden rounded-full bg-black/[.07] dark:bg-white/10 ${className}`}>
      <div className="h-full rounded-full transition-all duration-500" style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-dark))', width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 64, label }: { value: number; size?: number; label?: ReactNode }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={6} className="fill-none stroke-black/[.07] dark:stroke-white/10" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={6} strokeLinecap="round" fill="none" stroke="var(--accent)"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, value))} className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">{label ?? `${Math.round(value * 100)}%`}</div>
    </div>
  );
}

export type FeedbackTone = 'good' | 'ok' | 'bad';
const TONES: Record<FeedbackTone, { box: string; title: string; btn: string }> = {
  good: { box: 'bg-emerald-50/95 text-emerald-950 border-emerald-200/70 dark:bg-emerald-950/95 dark:text-emerald-50 dark:border-emerald-800/60', title: 'Bravo !', btn: 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_10px_24px_-12px_#059669]' },
  ok: { box: 'bg-amber-50/95 text-amber-950 border-amber-200/70 dark:bg-amber-950/95 dark:text-amber-50 dark:border-amber-800/60', title: 'Pas mal !', btn: 'bg-amber-500 hover:bg-amber-400 shadow-[0_10px_24px_-12px_#f59e0b]' },
  bad: { box: 'bg-rose-50/95 text-rose-950 border-rose-200/70 dark:bg-rose-950/95 dark:text-rose-50 dark:border-rose-800/60', title: 'Pas tout à fait…', btn: 'bg-rose-600 hover:bg-rose-500 shadow-[0_10px_24px_-12px_#e11d48]' },
};

/** Bandeau de correction en bas d'écran, avec bouton Continuer. */
export function Feedback({ tone, title, children, onContinue, label = 'Continuer' }: { tone: FeedbackTone; title?: string; children?: ReactNode; onContinue: () => void; label?: string }) {
  const t = TONES[tone];
  return (
    <div className={`fixed inset-x-0 bottom-0 z-30 animate-rise rounded-t-[2rem] border-t pb-safe shadow-lift backdrop-blur-xl ${t.box}`}>
      <div className="mx-auto max-w-xl px-5 pt-5">
        <p className="text-lg font-extrabold tracking-[-.012em]">{title ?? t.title}</p>
        {children && <div className="mt-1 space-y-1 text-[15px] leading-snug opacity-90">{children}</div>}
        <button autoFocus className={`btn mt-4 mb-2 w-full text-white ${t.btn}`} onClick={onContinue}>{label}</button>
      </div>
    </div>
  );
}

/** Bouton d'action fixé en bas (Vérifier…). */
export function BottomAction({ children, disabled, onClick }: { children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-sand-50 via-sand-50/95 to-sand-50/0 pb-safe dark:from-stone-950 dark:via-stone-950/95 dark:to-stone-950/0">
      <div className="mx-auto max-w-xl px-4 pt-6">
        <button className="btn-primary mb-2 w-full" disabled={disabled} onClick={onClick}>{children}</button>
      </div>
    </div>
  );
}

export function Instruction({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-[1.35rem] font-extrabold leading-tight tracking-[-.012em]">{children}</h2>
      {sub && <p className="mt-1 text-stone-500 dark:text-stone-400">{sub}</p>}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="card p-6 text-center">
      <div className="text-4xl">{icon}</div>
      <p className="mt-2 font-extrabold">{title}</p>
      {children && <div className="mt-1 text-sm text-stone-500 dark:text-stone-400">{children}</div>}
    </div>
  );
}
