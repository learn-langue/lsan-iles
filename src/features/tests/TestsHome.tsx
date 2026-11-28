import { Link } from 'react-router-dom';
import { LEVELS } from '../../content';
import { useApp } from '../../store/useApp';
import { useLangStats } from '../../store/selectors';
import { ScoreChart } from '../../components/ScoreChart';
import { IconChart, IconChevron, IconGrad, IconLock, IconTarget } from '../../components/icons';

const iconBox = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent';

export function TestsHome() {
  const lang = useApp((s) => s.activeLang)!;
  const st = useLangStats(lang);
  const placed = st.p.history.find((h) => h.kind === 'placement');
  const levelsWithContent = LEVELS.filter((l) => st.lessons.some((x) => x.level === l.level));
  return (
    <div className="space-y-5">
      <div className="px-1 pt-1">
        <h1 className="text-[1.65rem] font-extrabold tracking-[-.012em]">Tests</h1>
        <p className="text-sm text-stone-500 dark:text-stone-400">Mesure tes progrès et débloque les niveaux.</p>
      </div>

      <Link to="/tests/bilan" className="relative block overflow-hidden rounded-[2rem] p-6 text-white shadow-lift transition hover:brightness-105 active:scale-[.99]" style={{ background: 'linear-gradient(145deg, var(--accent) 0%, var(--accent-dark) 100%)' }}>
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/[.08]" />
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur"><IconChart className="h-5 w-5" /></span>
        <p className="mt-4 text-xl font-extrabold">Bilan d'évolution</p>
        <p className="mt-1 text-sm text-white/80">12 questions sur tout ce que tu as débloqué. Rejouable à volonté : chaque score est enregistré pour suivre tes progrès.</p>
        <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-bold text-stone-900">Commencer<IconChevron className="h-4 w-4" /></span>
      </Link>

      <section className="space-y-2.5">
        <h2 className="flex items-center gap-2 px-1 font-bold"><IconGrad className="h-[18px] w-[18px] text-stone-400" />Examens de palier</h2>
        {levelsWithContent.map((l) => {
          const locked = l.level > st.p.unlockedLevel;
          const exams = st.p.history.filter((h) => h.kind === 'exam' && h.level === l.level);
          const best = Math.max(0, ...exams.map((h) => h.score));
          const passed = exams.some((h) => h.passed);
          const body = (
            <>
              <span className={locked ? `${iconBox} !bg-black/[.05] !text-stone-400 dark:!bg-white/10` : iconBox}>{locked ? <IconLock className="h-5 w-5" /> : <span className="font-extrabold">{l.level}</span>}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">Niveau {l.level}</span>
                <span className="block truncate text-sm text-stone-500 dark:text-stone-400">{l.title}</span>
              </span>
              {best > 0 && <span className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-200'}`}>{Math.round(best * 100)} %</span>}
              {!locked && <IconChevron className="h-5 w-5 text-stone-300" />}
            </>
          );
          return locked ? (
            <div key={l.level} className="card flex items-center gap-3 p-4 opacity-60">{body}</div>
          ) : (
            <Link key={l.level} to={`/tests/examen/${l.level}`} className="card card-hover flex items-center gap-3 p-4">{body}</Link>
          );
        })}
      </section>

      <Link to="/tests/positionnement" className="card card-hover flex items-center gap-3 p-4">
        <span className={iconBox}><IconTarget className="h-5 w-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold">Test de positionnement</span>
          <span className="block text-sm text-stone-500 dark:text-stone-400">{placed ? `Fait le ${new Date(placed.date).toLocaleDateString('fr-FR')} : niveau ${placed.level}. Tu peux le refaire.` : 'Pour démarrer directement au bon niveau.'}</span>
        </span>
        <IconChevron className="h-5 w-5 text-stone-300" />
      </Link>

      {st.p.history.length > 0 && (
        <section className="card p-5">
          <h2 className="mb-2 flex items-center gap-2 font-bold"><IconChart className="h-[18px] w-[18px] text-stone-400" />Historique</h2>
          <ScoreChart history={st.p.history} />
        </section>
      )}
    </div>
  );
}
