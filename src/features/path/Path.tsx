import { Link } from 'react-router-dom';
import { LEVELS } from '../../content';
import { useApp } from '../../store/useApp';
import { useLangStats } from '../../store/selectors';

export function Path() {
  const lang = useApp((s) => s.activeLang)!;
  const st = useLangStats(lang);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Parcours</h1>
      {LEVELS.map((lvl) => {
        const locked = lvl.level > st.p.unlockedLevel;
        const lessons = st.lessons.filter((l) => l.level === lvl.level);
        const exam = st.p.history.filter((h) => h.kind === 'exam' && h.level === lvl.level);
        const passed = exam.some((h) => h.passed);
        return (
          <section key={lvl.level} className={locked ? 'opacity-50' : ''}>
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-extrabold text-white">{locked ? '🔒' : lvl.level}</span>
              <div>
                <p className="font-extrabold">Niveau {lvl.level} · {lvl.title}</p>
                <p className="text-sm text-stone-500">{lvl.subtitle}</p>
              </div>
            </div>
            <ol className="relative ml-5 space-y-3 border-l-2 border-dashed border-stone-200 pl-6 dark:border-stone-800">
              {lessons.length === 0 && <li className="card p-3 text-sm text-stone-500">Leçons à venir.</li>}
              {lessons.map((l) => {
                const rec = st.p.lessons[l.id];
                const isNext = !locked && st.nextLesson?.id === l.id && !rec;
                const dot = rec
                  ? 'bg-accent text-white'
                  : isNext
                    ? 'bg-white text-accent ring-4 ring-accent dark:bg-stone-900'
                    : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400';
                const body = (
                  <div className={`card flex items-center gap-3 p-4 transition ${isNext ? 'ring-2 ring-accent' : ''} ${locked ? '' : 'active:scale-[.99]'}`}>
                    <div className="min-w-0 flex-1">
                      {isNext && <p className="mb-0.5 text-xs font-extrabold uppercase tracking-wide text-accent">À toi de jouer</p>}
                      <p className="font-bold leading-snug">{l.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-stone-500">{l.goal}</p>
                      <p className="mt-1 text-xs font-bold text-stone-400">⏱️ {l.estimatedMinutes} min · {l.vocabulary.length} mots</p>
                    </div>
                    <span className="shrink-0 text-right text-sm leading-none" aria-label={rec ? `${rec.stars} étoile(s) sur 3` : undefined}>
                      {rec ? <>{'⭐'.repeat(rec.stars)}<span className="opacity-25">{'⭐'.repeat(3 - rec.stars)}</span></> : !locked && <span className={`btn px-3 py-2 text-sm ${isNext ? 'bg-accent text-white' : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300'}`}>▶</span>}
                    </span>
                  </div>
                );
                return (
                  <li key={l.id} className="relative">
                    <span aria-hidden className={`absolute -left-[2.45rem] top-4 flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${dot}`}>{rec ? '✓' : l.order}</span>
                    {locked ? body : <Link to={`/lecon/${l.id}`} className="block rounded-2xl">{body}</Link>}
                  </li>
                );
              })}
            </ol>
            <div className="mt-3 grid gap-2 pl-5">
              {lessons.length > 0 && !locked && (
                <Link to={`/tests/examen/${lvl.level}`} className="card flex items-center justify-between border-2 border-dashed border-accent p-4">
                  <div><p className="font-bold">🎓 Examen du niveau {lvl.level}</p><p className="text-sm text-stone-500">80 % pour débloquer le niveau suivant</p></div>
                  <span>{passed ? '✅' : '→'}</span>
                </Link>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
