import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LANG_META } from '../content';
import { visibleStreak } from '../domain/progress';
import { dayKey } from '../domain/dates';
import { useApp } from '../store/useApp';
import { ScriptGuide } from '../features/guide/ScriptGuide';

const NAV = [
  { to: '/', label: 'Accueil', icon: '🏠' },
  { to: '/parcours', label: 'Parcours', icon: '🗺️' },
  { to: '/reviser', label: 'Réviser', icon: '🃏' },
  { to: '/tests', label: 'Tests', icon: '🎯' },
  { to: '/tuteur', label: 'Tuteur', icon: '💬' },
];

export function Layout() {
  const lang = useApp((s) => s.activeLang)!;
  const p = useApp((s) => s.langs[lang]);
  const [guide, setGuide] = useState(false);
  const nav = useNavigate();
  const meta = LANG_META[lang];
  return (
    <div className="mx-auto min-h-app max-w-xl">
      <header className="pt-safe sticky top-0 z-20 border-b border-transparent bg-sand-50/90 backdrop-blur-md dark:bg-stone-950/90">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <button onClick={() => nav('/langue')} className="chip flex min-w-0 items-center gap-2 whitespace-nowrap py-1.5" aria-label={`Langue : ${meta.name}. Changer de langue`}>
            <span className="text-lg leading-none">{meta.flag}</span><span className="text-sm">{lang === 'darija' ? 'Darija' : 'Kabyle'}</span><span className="text-xs opacity-50">▾</span>
          </button>
          <div className="ml-auto flex items-center gap-1.5 whitespace-nowrap text-sm font-extrabold">
            <span title="Série de jours" className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">🔥 {visibleStreak(p.streak, dayKey())}</span>
            <span title="XP total" className="rounded-full bg-accent-soft px-2.5 py-1 text-accent-dark dark:text-white">⚡ {p.xp}</span>
            <button aria-label="Guide de lecture" onClick={() => setGuide(true)} className="flex h-9 w-9 items-center justify-center rounded-full text-base text-stone-500 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-stone-800">?</button>
            <NavLink to="/reglages" aria-label="Réglages" className={({ isActive }) => `flex h-9 w-9 items-center justify-center rounded-full text-lg hover:bg-stone-200/60 dark:hover:bg-stone-800 ${isActive ? 'bg-accent-soft' : ''}`}>⚙️</NavLink>
          </div>
        </div>
      </header>
      <main className="px-4 pt-2" style={{ paddingBottom: 'calc(var(--nav-h) + var(--safe-bottom) + 1.5rem)' }}><Outlet /></main>
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/90" style={{ paddingBottom: 'var(--safe-bottom)' }}>
        <div className="mx-auto grid max-w-xl grid-cols-5" style={{ height: 'var(--nav-h)' }}>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => `group flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${isActive ? 'text-accent' : 'text-stone-400 dark:text-stone-500'}`}>
              {({ isActive }) => (
                <>
                  <span className={`flex h-8 w-14 items-center justify-center rounded-full text-xl transition ${isActive ? 'bg-accent-soft scale-105' : 'grayscale-[60%] opacity-80'}`}>{n.icon}</span>
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
      {guide && <Sheet onClose={() => setGuide(false)}><ScriptGuide lang={lang} /></Sheet>}
    </div>
  );
}

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/40" onClick={onClose}>
      <div className="mx-auto max-h-[85dvh] w-full max-w-xl animate-pop overflow-y-auto overscroll-contain rounded-t-3xl bg-sand-50 p-5 dark:bg-stone-950" style={{ paddingBottom: 'calc(var(--safe-bottom) + 2.5rem)' }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex justify-end"><button onClick={onClose} className="text-2xl text-stone-400" aria-label="Fermer">✕</button></div>
        {children}
      </div>
    </div>
  );
}
