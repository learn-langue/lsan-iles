import { useEffect, useMemo, useRef, useState } from 'react';
import { METHODS, PLACES, PRAYER_ORDER, addDay, dayIn, distanceToKaaba, formatTime, nextPrayer, prayerTimes, qiblaBearing, type Place, type PrayerName } from '../../domain/prayer';
import { usePrayer } from '../../store/prayer';
import { useApp } from '../../store/useApp';
import { IconCompass, IconMoon, IconPin } from '../../components/icons';

/** dz : écriture darija (WhatsApp) ; std : transcription neutre, utilisée en mode kabyle. */
const NAMES: Record<PrayerName, { fr: string; ar: string; dz: string; std: string }> = {
  fajr: { fr: 'Aube', ar: 'الفجر', dz: 'Sobh', std: 'Fajr' },
  sunrise: { fr: 'Lever du soleil', ar: 'الشروق', dz: 'Chourouq', std: 'Chourouq' },
  dhuhr: { fr: 'Midi', ar: 'الظهر', dz: 'Dhohr', std: 'Dhohr' },
  asr: { fr: 'Après-midi', ar: 'العصر', dz: '3asr', std: 'Asr' },
  maghrib: { fr: 'Coucher du soleil', ar: 'المغرب', dz: 'Maghreb', std: 'Maghreb' },
  isha: { fr: 'Nuit', ar: 'العشاء', dz: '3icha', std: 'Icha' },
};

const deviceTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'Africa/Algiers'; } };

/** Lieu par défaut : d'après le fuseau de l'appareil. */
function defaultPlace(): Place {
  const tz = deviceTz();
  return PLACES.find((p) => p.tz === tz) ?? PLACES[0];
}

function useNow(everyMs = 30_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), everyMs); return () => clearInterval(t); }, [everyMs]);
  return now;
}

function countdown(ms: number) {
  const min = Math.max(0, Math.round(ms / 60_000));
  const h = Math.floor(min / 60);
  return h ? `${h} h ${String(min % 60).padStart(2, '0')}` : `${min} min`;
}

function hijri(tz: string) {
  try { return new Intl.DateTimeFormat('fr-FR-u-ca-islamic-umalqura', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch { return ''; }
}

/** Cap de la boussole (degrés depuis le nord), si l'appareil a un capteur. */
function useHeading() {
  const [heading, setHeading] = useState<number | null>(null);
  const [state, setState] = useState<'idle' | 'on' | 'denied' | 'unsupported'>('idle');
  const cleanup = useRef<() => void>();
  const got = useRef(false);
  useEffect(() => () => cleanup.current?.(), []);

  async function start() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DOE = (window as any).DeviceOrientationEvent;
    if (!DOE) { setState('unsupported'); return; }
    if (typeof DOE.requestPermission === 'function') {
      // iPhone : la permission doit être demandée au toucher d'un bouton.
      try { if ((await DOE.requestPermission()) !== 'granted') { setState('denied'); return; } } catch { setState('denied'); return; }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onOrient = (e: any) => {
      let h: number | null = null;
      if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
      else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
      if (h !== null) { got.current = true; setHeading(h); }
    };
    window.addEventListener('deviceorientationabsolute', onOrient);
    window.addEventListener('deviceorientation', onOrient);
    const timer = setTimeout(() => { if (!got.current) setState('unsupported'); }, 2500);
    cleanup.current = () => { clearTimeout(timer); window.removeEventListener('deviceorientationabsolute', onOrient); window.removeEventListener('deviceorientation', onOrient); };
    setState('on');
  }
  return { heading, state, start };
}

function Compass({ bearing, heading }: { bearing: number; heading: number | null }) {
  // Avec capteur : la rose tourne pour que N montre le nord réel. Sans capteur : nord en haut.
  const rose = heading === null ? 0 : -heading;
  const diff = heading === null ? null : ((bearing - heading + 540) % 360) - 180;
  const aligned = diff !== null && Math.abs(diff) <= 5;
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[17rem]">
      <div className={`absolute inset-0 rounded-full border transition-colors duration-300 ${aligned ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' : 'border-black/[.06] bg-sand-50 dark:border-white/10 dark:bg-white/[.03]'}`} />
      <svg viewBox="0 0 200 200" className="absolute inset-0 transition-transform duration-300 ease-out" style={{ transform: `rotate(${rose}deg)` }} aria-hidden>
        {Array.from({ length: 72 }, (_, i) => (
          <line key={i} x1="100" y1="10" x2="100" y2={i % 18 === 0 ? 22 : i % 2 === 0 ? 17 : 14} stroke="currentColor" strokeWidth={i % 18 === 0 ? 2 : 1}
            className={i % 18 === 0 ? 'text-stone-500' : 'text-stone-300 dark:text-stone-600'} transform={`rotate(${i * 5} 100 100)`} />
        ))}
        {(['N', 'E', 'S', 'O'] as const).map((c, i) => (
          <text key={c} x={100 + 62 * Math.sin((i * Math.PI) / 2)} y={100 - 62 * Math.cos((i * Math.PI) / 2) + 4.5} textAnchor="middle" fontSize="13" fontWeight="700"
            className={c === 'N' ? 'fill-rose-500' : 'fill-stone-400'}>{c}</text>
        ))}
        {/* Flèche vers la qibla */}
        <g transform={`rotate(${bearing} 100 100)`}>
          <line x1="100" y1="100" x2="100" y2="52" strokeWidth="5" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
          <path d="M100 40 L110 58 L90 58 Z" style={{ fill: 'var(--accent)' }} />
          <rect x="91" y="24" width="18" height="16" rx="2.5" className="fill-stone-900 stroke-stone-900 dark:stroke-white/50" strokeWidth="1" transform="translate(0 -6)" />
          <rect x="91" y="22" width="18" height="3" className="fill-amber-400" />
        </g>
        <circle cx="100" cy="100" r="6" className="fill-white stroke-stone-300 dark:fill-stone-900 dark:stroke-stone-600" strokeWidth="2" />
      </svg>
      {heading !== null && <div className="absolute left-1/2 top-0 h-5 w-1 -translate-x-1/2 -translate-y-2 rounded-full bg-stone-800 dark:bg-white" aria-hidden />}
    </div>
  );
}

export function Prayer() {
  const { place: saved, methodId, setPlace, setMethod } = usePrayer();
  const lang = useApp((s) => s.activeLang);
  const label = (k: PrayerName) => (lang === 'darija' ? NAMES[k].dz : NAMES[k].std);
  const place = saved ?? defaultPlace();
  const method = METHODS.find((m) => m.id === methodId) ?? (place.tz === 'Africa/Algiers' ? METHODS[0] : METHODS[1]);
  const now = useNow();
  const today = dayIn(place.tz, now);
  const day = useMemo(() => prayerTimes(today, place.lat, place.lon, method), [today, place, method]);
  const tomorrow = useMemo(() => prayerTimes(addDay(today), place.lat, place.lon, method), [today, place, method]);
  const next = nextPrayer(day, tomorrow, now);
  const bearing = qiblaBearing(place.lat, place.lon);
  const km = Math.round(distanceToKaaba(place.lat, place.lon));
  const { heading, state, start } = useHeading();
  const [geo, setGeo] = useState<'idle' | 'loading' | 'error'>('idle');

  function locateMe() {
    if (!navigator.geolocation) { setGeo('error'); return; }
    setGeo('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Arrondi à ~1 km : assez précis pour les horaires, et la position reste sur l'appareil.
        const r = (x: number) => Math.round(x * 100) / 100;
        setPlace({ id: 'gps', name: 'Ma position', lat: r(pos.coords.latitude), lon: r(pos.coords.longitude), tz: deviceTz() });
        setGeo('idle');
      },
      () => setGeo('error'),
      { timeout: 15_000, maximumAge: 3_600_000 },
    );
  }

  const diff = heading === null ? null : ((bearing - heading + 540) % 360) - 180;

  return (
    <div className="space-y-5">
      <div className="px-1 pt-1">
        <h1 className="text-[1.65rem] font-extrabold tracking-[-.012em]">Prière</h1>
        <p className="flex items-center gap-1 text-sm text-stone-500 dark:text-stone-400"><IconPin className="h-4 w-4" />{place.name}{hijri(place.tz) && <> · {hijri(place.tz)}</>}</p>
      </div>

      {/* Prochaine prière */}
      <section className="relative overflow-hidden rounded-[2rem] p-6 text-white shadow-lift" style={{ background: 'linear-gradient(145deg, var(--accent) 0%, var(--accent-dark) 100%)' }}>
        <IconMoon className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 text-white/[.08]" />
        <p className="eyebrow text-white/70">Prochaine prière</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-3xl font-extrabold">{label(next.name)}</p>
            <p className="text-sm text-white/80">{NAMES[next.name].fr} · <span dir="rtl" lang="ar">{NAMES[next.name].ar}</span></p>
          </div>
          <p className="text-4xl font-extrabold tabular-nums">{formatTime(next.at, place.tz)}</p>
        </div>
        <p className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold backdrop-blur">dans {countdown(next.at.getTime() - now.getTime())}</p>
      </section>

      {/* Horaires du jour */}
      <section className="card divide-y divide-stone-100 overflow-hidden dark:divide-white/5">
        {PRAYER_ORDER.map((k) => {
          const t = day.times[k];
          const isNext = next.name === k && next.at === t;
          const past = t < now && !isNext;
          return (
            <div key={k} className={`flex items-center gap-3 px-5 py-3.5 ${isNext ? 'bg-accent-soft' : ''} ${past ? 'opacity-45' : ''}`}>
              <span className="min-w-0 flex-1">
                <span className={`block font-bold ${isNext ? 'text-accent-dark dark:text-white' : ''}`}>{label(k)}{k === 'sunrise' && <span className="ml-2 text-xs font-semibold text-stone-400">pas une prière</span>}</span>
                <span className="block text-[13px] text-stone-500 dark:text-stone-400">{NAMES[k].fr}</span>
              </span>
              <span dir="rtl" lang="ar" className="text-sm text-stone-400">{NAMES[k].ar}</span>
              <span className={`w-14 text-right text-lg font-extrabold tabular-nums ${isNext ? 'text-accent' : ''}`}>{formatTime(t, place.tz)}</span>
            </div>
          );
        })}
      </section>

      {/* Qibla */}
      <section className="card p-5">
        <h2 className="flex items-center gap-2 font-bold"><IconCompass className="h-[18px] w-[18px] text-stone-400" />Direction de la qibla</h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          <b className="text-stone-800 dark:text-stone-100">{Math.round(bearing)}°</b> depuis le nord, dans le sens des aiguilles d'une montre · La Mecque à {km.toLocaleString('fr-FR')} km
        </p>
        <div className="mt-5"><Compass bearing={bearing} heading={heading} /></div>
        <div className="mt-5 text-center text-sm">
          {state === 'on' && heading !== null ? (
            Math.abs(diff!) <= 5
              ? <p className="font-bold text-emerald-600 dark:text-emerald-400">Tu es face à la qibla ✓</p>
              : <p className="text-stone-500 dark:text-stone-400">Tourne-toi vers la {diff! > 0 ? 'droite' : 'gauche'} de {Math.abs(Math.round(diff!))}°, jusqu'à ce que la flèche pointe vers le haut.</p>
          ) : state === 'denied' ? (
            <p className="text-stone-500">Accès à la boussole refusé. Sur iPhone : Réglages → Safari → Mouvement et orientation.</p>
          ) : state === 'unsupported' ? (
            <p className="text-stone-500">Pas de boussole sur cet appareil : le nord est en haut de la rose. Utilise une boussole et vise {Math.round(bearing)}°.</p>
          ) : (
            <button className="btn-primary w-full" onClick={start}><IconCompass className="h-5 w-5" />Activer la boussole</button>
          )}
          <p className="mt-3 text-xs text-stone-400">Tiens le téléphone à plat, loin des objets métalliques et des aimants.</p>
        </div>
      </section>

      {/* Réglages */}
      <section className="card space-y-4 p-5">
        <h2 className="font-bold">Lieu et méthode de calcul</h2>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-stone-500 dark:text-stone-400">Ville</span>
          <select className="chip w-full" value={place.id === 'gps' ? 'gps' : place.id} onChange={(e) => { const p = PLACES.find((x) => x.id === e.target.value); if (p) setPlace(p); }}>
            {place.id === 'gps' && <option value="gps">Ma position ({place.lat}, {place.lon})</option>}
            <optgroup label="Algérie">{PLACES.filter((p) => p.tz === 'Africa/Algiers').map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
            <optgroup label="France">{PLACES.filter((p) => p.tz === 'Europe/Paris').map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
          </select>
        </label>
        <button className="btn-ghost w-full" onClick={locateMe} disabled={geo === 'loading'}>
          <IconPin className="h-5 w-5" />{geo === 'loading' ? 'Localisation…' : 'Utiliser ma position'}
        </button>
        {geo === 'error' && <p className="text-sm text-rose-600">Position indisponible (refusée ou hors ligne). Choisis une ville dans la liste.</p>}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-stone-500 dark:text-stone-400">Méthode</span>
          <select className="chip w-full" value={method.id} onChange={(e) => setMethod(e.target.value)}>
            {METHODS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
          <span className="mt-1.5 block text-xs text-stone-400">{method.note}. Asr selon le rite malékite.</span>
        </label>
        <p className="text-xs text-stone-400">Horaires calculés sur l'appareil, sans connexion. Ils peuvent différer de quelques minutes du calendrier de ta mosquée.</p>
      </section>
    </div>
  );
}
