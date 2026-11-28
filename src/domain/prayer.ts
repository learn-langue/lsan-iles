/**
 * Horaires de prière et direction de la qibla, calculés sur l'appareil (hors ligne).
 * Algorithme astronomique classique (celui de PrayTimes.org) : position du soleil,
 * angles sous l'horizon pour l'aube et la nuit, ombre pour l'asr.
 */

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface Method { id: string; label: string; fajr: number; isha: number; note: string }

/** Angles du soleil sous l'horizon pour l'aube (fajr) et la nuit (isha). Asr : ombre = 1 × l'objet (rite malékite). */
export const METHODS: Method[] = [
  { id: 'algerie', label: 'Algérie (ministère des Affaires religieuses)', fajr: 18, isha: 17, note: 'Aube à 18°, nuit à 17°' },
  { id: 'france', label: 'France (angle de 12°)', fajr: 12, isha: 12, note: 'Aube et nuit à 12°, usage courant en France' },
  { id: 'mwl', label: 'Ligue islamique mondiale', fajr: 18, isha: 17, note: 'Aube à 18°, nuit à 17°' },
];

export interface Place { id: string; name: string; lat: number; lon: number; tz: string }

export const PLACES: Place[] = [
  { id: 'alger', name: 'Alger', lat: 36.7538, lon: 3.0588, tz: 'Africa/Algiers' },
  { id: 'oran', name: 'Oran', lat: 35.6971, lon: -0.6308, tz: 'Africa/Algiers' },
  { id: 'constantine', name: 'Constantine', lat: 36.365, lon: 6.6147, tz: 'Africa/Algiers' },
  { id: 'tizi', name: 'Tizi Ouzou', lat: 36.7169, lon: 4.0497, tz: 'Africa/Algiers' },
  { id: 'bejaia', name: 'Béjaïa', lat: 36.7509, lon: 5.0567, tz: 'Africa/Algiers' },
  { id: 'setif', name: 'Sétif', lat: 36.1911, lon: 5.4137, tz: 'Africa/Algiers' },
  { id: 'annaba', name: 'Annaba', lat: 36.9, lon: 7.7667, tz: 'Africa/Algiers' },
  { id: 'tlemcen', name: 'Tlemcen', lat: 34.8783, lon: -1.315, tz: 'Africa/Algiers' },
  { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { id: 'lyon', name: 'Lyon', lat: 45.764, lon: 4.8357, tz: 'Europe/Paris' },
  { id: 'marseille', name: 'Marseille', lat: 43.2965, lon: 5.3698, tz: 'Europe/Paris' },
  { id: 'toulouse', name: 'Toulouse', lat: 43.6047, lon: 1.4442, tz: 'Europe/Paris' },
  { id: 'lille', name: 'Lille', lat: 50.6292, lon: 3.0573, tz: 'Europe/Paris' },
];

export const KAABA = { lat: 21.4225, lon: 39.8262 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fix = (a: number, b: number) => { const x = a - b * Math.floor(a / b); return x < 0 ? x + b : x; };
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
const arcsin = (x: number) => deg(Math.asin(x));
const arccos = (x: number) => deg(Math.acos(x));
const arccot = (x: number) => deg(Math.atan(1 / x));
const arctan2 = (y: number, x: number) => deg(Math.atan2(y, x));

/** Jour julien à 0 h UTC. */
function julian(y: number, m: number, d: number): number {
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524.5;
}

/** Déclinaison du soleil et équation du temps (heures). */
function sun(jd: number) {
  const D = jd - 2451545.0;
  const g = fix(357.529 + 0.98560028 * D, 360);
  const q = fix(280.459 + 0.98564736 * D, 360);
  const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = fix(arctan2(cos(e) * sin(L), cos(L)) / 15, 24);
  return { decl: arcsin(sin(e) * sin(L)), eqt: q / 15 - RA };
}

export interface PrayerTimes { date: string; times: Record<PrayerName, Date> }

/**
 * Horaires d'une journée (date au format AAAA-MM-JJ, jour civil du lieu).
 * Les heures sont rendues comme des instants (Date) : on les affiche ensuite dans le fuseau du lieu.
 */
export function prayerTimes(date: string, lat: number, lon: number, method: Method): PrayerTimes {
  const [y, m, d] = date.split('-').map(Number);
  const jd = julian(y, m, d) - lon / (15 * 24);

  const midDay = (t: number) => fix(12 - sun(jd + t).eqt, 24);
  const angleTime = (angle: number, t: number, before: boolean) => {
    const { decl } = sun(jd + t);
    const noon = midDay(t);
    const T = arccos((-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat))) / 15;
    return noon + (before ? -T : T);
  };
  const asrTime = (t: number) => {
    const { decl } = sun(jd + t);
    return angleTime(-arccot(1 + tan(Math.abs(lat - decl))), t, false);
  };

  // Deux passes : la première avec des heures approximatives, la seconde affine.
  let h = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
  for (let pass = 0; pass < 2; pass++) {
    const p = (x: number) => x / 24;
    h = {
      fajr: angleTime(method.fajr, p(h.fajr), true),
      sunrise: angleTime(0.833, p(h.sunrise), true),
      dhuhr: midDay(p(h.dhuhr)),
      asr: asrTime(p(h.asr)),
      maghrib: angleTime(0.833, p(h.maghrib), false),
      isha: angleTime(method.isha, p(h.isha), false),
    };
  }

  // Hautes latitudes (été en France) : si le soleil ne descend pas assez, on prend une fraction de la nuit.
  const night = 24 - (h.maghrib - h.sunrise);
  const fajrMax = (method.fajr / 60) * night;
  if (Number.isNaN(h.fajr) || h.sunrise - h.fajr > fajrMax) h.fajr = h.sunrise - fajrMax;
  const ishaMax = (method.isha / 60) * night;
  if (Number.isNaN(h.isha) || h.isha - h.maghrib > ishaMax) h.isha = h.maghrib + ishaMax;

  const base = Date.UTC(y, m - 1, d);
  const toDate = (hours: number) => new Date(base + Math.round((hours - lon / 15) * 3600) * 1000);
  const times = Object.fromEntries(PRAYER_ORDER.map((k) => [k, toDate(h[k])])) as Record<PrayerName, Date>;
  return { date, times };
}

/** Direction de la qibla en degrés depuis le nord, dans le sens des aiguilles d'une montre. */
export function qiblaBearing(lat: number, lon: number): number {
  const dLon = rad(KAABA.lon - lon);
  const p1 = rad(lat);
  const p2 = rad(KAABA.lat);
  const b = Math.atan2(Math.sin(dLon), Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dLon));
  return fix(deg(b), 360);
}

/** Distance jusqu'à la Kaaba (km, grand cercle). */
export function distanceToKaaba(lat: number, lon: number): number {
  const R = 6371;
  const dLat = rad(KAABA.lat - lat);
  const dLon = rad(KAABA.lon - lon);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Jour civil (AAAA-MM-JJ) d'un instant dans un fuseau donné. */
export function dayIn(tz: string, at: Date = new Date()): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Heure HH:MM dans le fuseau du lieu. */
export function formatTime(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('fr-FR', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(d);
}

/** Prochaine prière (le lever du soleil n'est pas une prière) ; après l'isha, c'est le fajr du lendemain. */
export function nextPrayer(today: PrayerTimes, tomorrow: PrayerTimes, now: Date): { name: PrayerName; at: Date } {
  for (const k of PRAYER_ORDER) if (k !== 'sunrise' && today.times[k] > now) return { name: k, at: today.times[k] };
  return { name: 'fajr', at: tomorrow.times.fajr };
}

export function addDay(date: string, n = 1): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
