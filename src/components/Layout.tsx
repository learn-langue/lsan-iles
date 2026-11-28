import { useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LANG_META } from '../content';
import { visibleStreak } from '../domain/progress';
import { dayKey } from '../domain/dates';
import { useApp } from '../store/useApp';
import { ScriptGuide } from '../features/guide/ScriptGuide';
import { IconBolt, IconBook, IconCards, IconChat, IconChevronDown, IconFlame, IconHome, IconMoon, IconPath, IconSettings, IconTarget, LangMark } from './icons';

const NAV = [
  { to: '/', label: 'Accueil', Icon: IconHome },
  { to: '/parcours', label: 'Parcours', Icon: IconPath },
  { to: '/reviser', label: 'Réviser', Icon: IconCards },
  { to: '/tests', label: 'Tests', Icon: IconTarget },
  { to: '/tuteur', label: 'Tuteur', Icon: IconChat },
  { to: '/priere', label: 'Prière', Icon: IconMoon },
];

const roundBtn = 'flex h-9 w-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-black/5 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white';

export function Layout() {
  const lang = useApp((s) => s.activeLang)!;
  const p = useApp((s) => s.langs[lang]);
  const [guide, setGuide] = useState(false);
  const nav = useNavigate();
  const meta = LANG_META[lang];
  const streak = visibleStreak(p.streak, dayKey());
  return (
    <div className="mx-auto min-h-app max-w-xl">
      <header className="pt-safe sticky top-0 z-20 bg-sand-50/80 backdrop-blur-xl backdrop-saturate-150 dark:bg-stone-950/80">
        <div className="flex items-center gap-2 px-4 py-3">
          <button onClick={() => nav('/langue')} className="flex min-w-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition hover:bg-black/5 dark:hover:bg-white/10" aria-label={`Langue : ${meta.name}. Changer de langue`}>
            <LangMark lang={lang} className="h-8 w-8 rounded-full text-base" />
            <span className="text-[15px] font-bold">{lang === 'darija' ? 'Darija' : 'Kabyle'}</span>
            <IconChevronDown className="h-4 w-4 text-stone-400" />
          </button>
          <div className="ml-auto flex items-center gap-1 whitespace-nowrap text-sm font-bold tabular-nums">
            <span title="Série de jours" className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 ${streak ? 'text-orange-600 dark:text-orange-400' : 'text-stone-400'}`}>
              <IconFlame className="h-4 w-4" filled={streak > 0} />{streak}
            </span>
            <span title="XP total" className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-accent">
              <IconBolt className="h-4 w-4" filled />{p.xp}
            </span>
            <button aria-label="Guide de lecture" onClick={() => setGuide(true)} className={roundBtn}><IconBook className="h-[18px] w-[18px]" /></button>
            <NavLink to="/reglages" aria-label="Réglages" className={({ isActive }) => `${roundBtn} ${isActive ? 'bg-accent-soft !text-accent' : ''}`}><IconSettings className="h-[18px] w-[18px]" /></NavLink>
          </div>
        </div>
      </header>
      <main className="px-4 pt-1" style={{ paddingBottom: 'calc(var(--nav-h) + var(--safe-bottom) + 2rem)' }}><Outlet /></main>
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 px-3" style={{ paddingBottom: 'max(var(--safe-bottom), .75rem)' }}>
        <div className="mx-auto grid max-w-md grid-cols-6 rounded-[1.75rem] border border-black/[.06] bg-white/85 p-1.5 shadow-lift backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-stone-900/85" style={{ height: 'var(--nav-h)' }}>
          {NAV.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 rounded-[1.35rem] text-[10.5px] font-bold transition-colors duration-200 ${isActive ? 'bg-accent-soft text-accent' : 'text-stone-400 hover:text-stone-700 dark:text-stone-500 dark:hover:text-stone-200'}`}>
              {({ isActive }) => (
                <>
                  <Icon className={`h-[22px] w-[22px] transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                  {label}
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
    <div className="fixed inset-0 z-40 flex items-end bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-auto max-h-[85dvh] w-full max-w-xl animate-rise overflow-y-auto overscroll-contain rounded-t-[2rem] bg-sand-50 p-5 shadow-lift dark:bg-stone-950" style={{ paddingBottom: 'calc(var(--safe-bottom) + 2.5rem)' }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <span className="mx-auto h-1.5 w-10 rounded-full bg-stone-300 dark:bg-stone-700" />
        </div>
        <div className="-mt-6 mb-2 flex justify-end"><button onClick={onClose} className={roundBtn} aria-label="Fermer">✕</button></div>
        {children}
      </div>
    </div>
  );
}
