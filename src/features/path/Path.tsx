import { Link } from 'react-router-dom';
import { LEVELS } from '../../content';
import { useApp } from '../../store/useApp';
import { useLangStats } from '../../store/selectors';
import { IconCheck, IconChevron, IconGrad, IconLock, IconPlay, IconTimer } from '../../components/icons';

export function Path() {
  const lang = useApp((s) => s.activeLang)!;
  const st = useLangStats(lang);
  return (
    <div className="space-y-8">
      <div className="px-1 pt-1">
        <h1 className="text-[1.65rem] font-extrabold tracking-[-.012em]">Parcours</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">{Object.keys(st.p.lessons).length} leçon(s) terminée(s) sur {st.lessons.length}</p>
      </div>
      {LEVELS.map((lvl) => {
        const locked = lvl.level > st.p.unlockedLevel;
        const lessons = st.lessons.filter((l) => l.level === lvl.level);
        const exam = st.p.history.filter((h) => h.kind === 'exam' && h.level === lvl.level);
        const passed = exam.some((h) => h.passed);
        return (
          <section key={lvl.level} className={locked ? 'opacity-55' : ''}>
            <div className="mb-3 flex items-center gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg font-extrabold ${locked ? 'bg-black/[.06] text-stone-400 dark:bg-white/10' : 'text-white shadow-soft'}`} style={locked ? undefined : { background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))' }}>{locked ? <IconLock className="h-5 w-5" /> : lvl.level}</span>
              <div>
                <p className="eyebrow text-stone-400">Niveau {lvl.level}</p>
                <p className="font-extrabold leading-tight tracking-[-.012em]">{lvl.title}</p>
                <p className="text-sm text-stone-500 dark:text-stone-400">{lvl.subtitle}</p>
              </div>
            </div>
            <ol className="relative ml-5 space-y-3 border-l-2 border-stone-200/80 pl-6 dark:border-white/10">
              {lessons.length === 0 && <li className="card p-3 text-sm text-stone-500">Leçons à venir.</li>}
              {lessons.map((l) => {
                const rec = st.p.lessons[l.id];
                const isNext = !locked && st.nextLesson?.id === l.id && !rec;
                const dot = rec
                  ? 'bg-accent text-white'
                  : isNext
                    ? 'bg-white text-accent ring-[3px] ring-accent dark:bg-stone-900'
                    : 'bg-sand-100 text-stone-500 ring-4 ring-sand-50 dark:bg-stone-800 dark:text-stone-400 dark:ring-stone-950';
                const body = (
                  <div className={`card flex items-center gap-3 p-4 ${isNext ? 'ring-2 ring-accent' : ''} ${locked ? '' : 'card-hover'}`}>
                    <div className="min-w-0 flex-1">
                      {isNext && <p className="eyebrow mb-1 text-accent">À toi de jouer</p>}
                      <p className="font-bold leading-snug">{l.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-stone-500 dark:text-stone-400">{l.goal}</p>
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-stone-400"><IconTimer className="h-3.5 w-3.5" />{l.estimatedMinutes} min · {l.vocabulary.length} mots</p>
                    </div>
                    <span className="shrink-0 text-right text-sm leading-none" aria-label={rec ? `${rec.stars} étoile(s) sur 3` : undefined}>
                      {rec ? <>{'⭐'.repeat(rec.stars)}<span className="opacity-25">{'⭐'.repeat(3 - rec.stars)}</span></> : !locked && <span className={`flex h-10 w-10 items-center justify-center rounded-full ${isNext ? 'bg-accent text-white shadow-soft' : 'bg-black/[.05] text-stone-500 dark:bg-white/10 dark:text-stone-300'}`}><IconPlay className="ml-0.5 h-4 w-4" /></span>}
                    </span>
                  </div>
                );
                return (
                  <li key={l.id} className="relative">
                    <span aria-hidden className={`absolute -left-[2.45rem] top-4 flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${dot}`}>{rec ? <IconCheck className="h-4 w-4" /> : l.order}</span>
                    {locked ? body : <Link to={`/lecon/${l.id}`} className="block rounded-2xl">{body}</Link>}
                  </li>
                );
              })}
            </ol>
            <div className="mt-3 grid gap-2 pl-5">
              {lessons.length > 0 && !locked && (
                <Link to={`/tests/examen/${lvl.level}`} className="card card-hover flex items-center gap-3 !border-2 border-dashed p-4" style={{ borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)" }}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent"><IconGrad className="h-5 w-5" /></span>
                  <div className="flex-1"><p className="font-bold">Examen du niveau {lvl.level}</p><p className="text-sm text-stone-500 dark:text-stone-400">80 % pour débloquer le niveau suivant</p></div>
                  {passed ? <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white"><IconCheck className="h-4 w-4" /></span> : <IconChevron className="h-5 w-5 text-accent" />}
                </Link>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
