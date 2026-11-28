import { useNavigate } from 'react-router-dom';
import { LANG_META } from '../../content';
import type { Lang } from '../../domain/types';
import { useApp } from '../../store/useApp';
import { IconBolt, IconChevron, LangMark } from '../../components/icons';

export function LanguagePicker() {
  const setLang = useApp((s) => s.setLang);
  const langs = useApp((s) => s.langs);
  const nav = useNavigate();
  const pick = (l: Lang) => {
    setLang(l);
    nav(langs[l].history.some((h) => h.kind === 'placement') || Object.keys(langs[l].lessons).length ? '/' : '/bienvenue');
  };
  return (
    <div className="mx-auto flex min-h-app max-w-xl flex-col justify-center px-5 py-10">
      <div className="animate-rise text-center">
        <p className="eyebrow text-stone-400">Darija · Taqbaylit</p>
        <h1 className="mt-2 text-5xl font-extrabold tracking-[-.012em]">Lsan</h1>
        <p className="mt-3 text-stone-500 dark:text-stone-400">Quelle langue veux-tu pratiquer aujourd'hui ?</p>
      </div>
      <div className="mt-10 grid gap-4">
        {(Object.keys(LANG_META) as Lang[]).map((l, i) => {
          const m = LANG_META[l];
          return (
            <button key={l} onClick={() => pick(l)} style={{ animationDelay: `${80 + i * 70}ms` }}
              className={`theme-${m.color} card card-hover group flex animate-rise items-center gap-4 p-5 text-left`}>
              <LangMark lang={l} className="h-16 w-16 rounded-[1.25rem] text-3xl shadow-soft" />
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-extrabold tracking-[-.012em]">{m.name}</span>
                <span className="block text-sm font-semibold text-accent">{m.native}</span>
                <span className="mt-1 block text-sm text-stone-500 dark:text-stone-400">{m.tagline}</span>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-dark dark:text-white">
                  <IconBolt className="h-3.5 w-3.5" filled />{langs[l].xp} XP · niveau {langs[l].unlockedLevel}
                </span>
              </span>
              <IconChevron className="h-5 w-5 shrink-0 text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-accent" />
            </button>
          );
        })}
      </div>
      <p className="mt-10 text-center text-xs text-stone-400">Tout reste sur cet appareil. Progressions séparées, bascule libre.</p>
    </div>
  );
}
