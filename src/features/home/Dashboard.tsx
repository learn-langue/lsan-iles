import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { LANG_META, LEVELS } from '../../content';
import { visibleStreak } from '../../domain/progress';
import { useApp } from '../../store/useApp';
import { useLangStats } from '../../store/selectors';
import { ProgressBar, Ring } from '../../components/ui';
import { useW } from '../../components/text';
import { ScoreChart } from '../../components/ScoreChart';
import { InstallHint } from '../../components/InstallHint';
import { IconBandage, IconCards, IconChart, IconChevron, IconFlame, IconPlay, IconTimer } from '../../components/icons';

function greeting(lang: 'darija' | 'kabyle') {
  const h = new Date().getHours();
  if (lang === 'kabyle') return h < 12 ? 'Sbaḥ lxir' : 'Azul';
  return h < 12 ? 'Sbah lkhir' : h < 18 ? 'Salam' : 'Msa lkhir';
}

function SectionTitle({ icon, children, action }: { icon: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-bold"><span className="text-stone-400">{icon}</span>{children}</h2>
      {action}
    </div>
  );
}

export function Dashboard() {
  const lang = useApp((s) => s.activeLang)!;
  const goal = useApp((s) => s.settings.dailyGoalXp);
  const gender = useApp((s) => s.settings.learnerGender);
  const st = useLangStats(lang);
  const w = useW();
  const lvl = LEVELS.find((l) => l.level === st.p.unlockedLevel) ?? LEVELS[0];
  const next = st.nextLesson;
  const nextDone = next && st.p.lessons[next.id];
  const levelLessons = st.lessons.filter((l) => l.level === lvl.level);
  const levelDone = levelLessons.filter((l) => st.p.lessons[l.id]).length;
  const lastTests = [...st.p.history].reverse().slice(0, 5);
  const streak = visibleStreak(st.p.streak, st.today);
  const goalPct = Math.min(1, st.xpToday / goal);

  return (
    <div className="space-y-5">
      <div className="animate-rise px-1 pt-1">
        <p className="text-sm font-semibold text-stone-500 dark:text-stone-400">{greeting(lang)} 👋</p>
        <h1 className="text-[1.65rem] font-extrabold leading-tight tracking-[-.012em]">{gender === 'f' ? 'Prête pour ta leçon ?' : gender === 'm' ? 'Prêt pour ta leçon ?' : 'On continue ?'}</h1>
      </div>

      {/* Carte principale : prochaine leçon */}
      <section className="relative animate-rise overflow-hidden rounded-[2rem] p-6 text-white shadow-lift" style={{ background: 'linear-gradient(145deg, var(--accent) 0%, var(--accent-dark) 100%)' }}>
        <span aria-hidden className="pointer-events-none absolute -right-6 -top-10 select-none text-[10rem] font-bold leading-none text-white/[.08]">{lang === 'darija' ? 'د' : 'ⵣ'}</span>
        <span aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-white/[.07]" />
        <div className="relative">
          <p className="eyebrow text-white/70">Niveau {lvl.level} · {LANG_META[lang].name}</p>
          <p className="mt-1 text-sm font-semibold text-white/85">{lvl.title}</p>
          {next ? (
            <>
              <p className="mt-5 text-sm text-white/70">{nextDone ? 'Rejouer pour gagner des étoiles' : 'Prochaine leçon'}</p>
              <h2 className="text-2xl font-extrabold leading-tight tracking-[-.012em]">{next.title}</h2>
              <div className="mt-5 flex items-center gap-3">
                <Link to={`/lecon/${next.id}`} className="btn flex-1 bg-white text-stone-900 shadow-[0_10px_24px_-12px_rgb(0_0_0/.5)] hover:bg-white/90">
                  <IconPlay className="h-4 w-4" />{nextDone ? 'Rejouer' : 'Commencer'}
                </Link>
                <span className="flex items-center gap-1 rounded-2xl bg-white/15 px-3 py-3.5 text-sm font-bold backdrop-blur"><IconTimer className="h-4 w-4" />{next.estimatedMinutes} min</span>
              </div>
            </>
          ) : <p className="mt-5">Aucune leçon disponible pour ce niveau pour l'instant.</p>}
          {levelLessons.length > 0 && (
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs font-semibold text-white/75"><span>Progression du niveau</span><span>{levelDone}/{levelLessons.length} leçons</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${(levelDone / levelLessons.length) * 100}%` }} /></div>
            </div>
          )}
        </div>
      </section>

      <InstallHint />

      {/* Statistiques du jour */}
      <section className="grid grid-cols-3 gap-3">
        <div className="card flex flex-col items-center justify-center gap-1 p-3">
          <Ring value={st.mastery} size={58} />
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">Maîtrise N{lvl.level}</p>
        </div>
        <div className="card flex flex-col items-center justify-center gap-0.5 p-3">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full ${streak ? 'bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400' : 'bg-stone-100 text-stone-400 dark:bg-white/5'}`}><IconFlame className="h-5 w-5" filled={streak > 0} /></span>
          <p className="text-2xl font-extrabold tabular-nums">{streak}<span className="ml-1 text-xs font-semibold text-stone-400">j</span></p>
          <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">record {st.p.streak.best}</p>
        </div>
        <div className="card flex flex-col justify-center gap-1.5 p-3">
          <p className="text-center text-2xl font-extrabold tabular-nums">{st.xpToday}<span className="text-sm font-semibold text-stone-400">/{goal}</span></p>
          <ProgressBar value={goalPct} className="h-2" />
          <p className="text-center text-[11px] font-semibold text-stone-500 dark:text-stone-400">{goalPct >= 1 ? 'Objectif atteint 🎉' : 'XP du jour'}</p>
        </div>
      </section>

      {/* Raccourcis */}
      <section className="grid grid-cols-2 gap-3">
        {[
          { to: '/reviser', Icon: IconCards, title: 'Réviser', sub: st.due.length ? `${st.due.length} carte${st.due.length > 1 ? 's' : ''} à revoir` : 'Rien d’urgent', hot: st.due.length > 0 },
          { to: '/sprint', Icon: IconTimer, title: 'Sprint 60 s', sub: `Record : ${st.p.sprintBest}`, hot: false },
        ].map(({ to, Icon, title, sub, hot }) => (
          <Link key={to} to={to} className="card card-hover group flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent"><Icon className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block font-bold">{title}</span>
              <span className={`block truncate text-[13px] ${hot ? 'font-semibold text-accent' : 'text-stone-500 dark:text-stone-400'}`}>{sub}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="card p-5">
        <SectionTitle icon={<IconBandage className="h-[18px] w-[18px]" />} action={st.fragile.length > 0 && <Link to="/reviser?mode=fragiles" className="flex items-center text-sm font-bold text-accent">Réviser<IconChevron className="h-4 w-4" /></Link>}>Mots fragiles</SectionTitle>
        {st.fragile.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Aucun pour l'instant. Les mots que tu rates souvent apparaîtront ici.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 dark:divide-white/5">
            {st.fragile.slice(0, 6).map((v) => (
              <li key={v.id} className="flex justify-between gap-3 py-2.5 text-[15px]"><b className="font-semibold">{w(v, lang)}</b><span className="text-right text-stone-500 dark:text-stone-400">{v.fr}</span></li>
            ))}
          </ul>
        )}
      </section>

      <section className="card p-5">
        <SectionTitle icon={<IconChart className="h-[18px] w-[18px]" />} action={<Link to="/tests/bilan" className="flex items-center text-sm font-bold text-accent">Faire un bilan<IconChevron className="h-4 w-4" /></Link>}>Mes scores aux tests</SectionTitle>
        {st.p.history.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">Fais un bilan d'évolution pour voir ta courbe de progrès ici.</p>
        ) : (
          <>
            <div className="mt-2"><ScoreChart history={st.p.history} /></div>
            <ul className="mt-2 space-y-1.5">
              {lastTests.map((h, i) => (
                <li key={i} className="flex items-center gap-3 rounded-2xl bg-black/[.025] px-3 py-2 text-sm dark:bg-white/[.04]">
                  <span className="w-20 shrink-0 text-stone-500 dark:text-stone-400">{new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
                  <span className="flex-1 font-semibold">{h.kind === 'placement' ? 'Positionnement' : h.kind === 'exam' ? `Examen N${h.level}` : 'Bilan'}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${h.kind === 'exam' ? (h.passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300') : 'bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-200'}`}>{Math.round(h.score * 100)} %</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
