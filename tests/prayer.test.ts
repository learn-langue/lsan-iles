import { describe, expect, it } from 'vitest';
import { METHODS, PLACES, PRAYER_ORDER, addDay, dayIn, distanceToKaaba, formatTime, nextPrayer, prayerTimes, qiblaBearing } from '../src/domain/prayer';

const algerie = METHODS.find((m) => m.id === 'algerie')!;
const minutes = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const near = (got: string, want: string, tol = 3) => expect(Math.abs(minutes(got) - minutes(want)), `${got} au lieu de ~${want}`).toBeLessThanOrEqual(tol);

describe('horaires de prière', () => {
  it('retrouve le lever, le midi solaire et le coucher à Paris au solstice d’été', () => {
    // Références : lever 05:47, midi solaire 13:53, coucher 21:58 (heure de Paris, 21 juin 2024).
    const t = prayerTimes('2024-06-21', 48.8566, 2.3522, algerie).times;
    near(formatTime(t.sunrise, 'Europe/Paris'), '05:47');
    near(formatTime(t.dhuhr, 'Europe/Paris'), '13:53');
    near(formatTime(t.maghrib, 'Europe/Paris'), '21:58');
  });

  it('place le dhohr de La Mecque vers 12 h 28 à l’équinoxe', () => {
    near(formatTime(prayerTimes('2024-03-20', 21.4225, 39.8262, algerie).times.dhuhr, 'Asia/Riyadh'), '12:28');
  });

  it('donne toujours six horaires dans le bon ordre, même l’été en France', () => {
    for (const place of PLACES) for (const method of METHODS) for (const date of ['2026-01-15', '2026-03-20', '2026-06-21', '2026-09-23', '2026-12-21']) {
      const { times } = prayerTimes(date, place.lat, place.lon, method);
      const list = PRAYER_ORDER.map((k) => times[k].getTime());
      list.forEach((x, i) => expect(Number.isFinite(x), `${place.name} ${date} ${PRAYER_ORDER[i]}`).toBe(true));
      for (let i = 1; i < list.length; i++) expect(list[i], `${place.name} ${date} ${method.id} : ${PRAYER_ORDER[i - 1]} < ${PRAYER_ORDER[i]}`).toBeGreaterThan(list[i - 1]);
      expect(dayIn(place.tz, times.dhuhr), `${place.name} ${date} : dhohr le bon jour`).toBe(date);
    }
  });

  it('avance l’aube quand l’angle est plus grand (18° avant 12°)', () => {
    const france = METHODS.find((m) => m.id === 'france')!;
    const a = prayerTimes('2026-03-20', 36.7538, 3.0588, algerie).times.fajr;
    const b = prayerTimes('2026-03-20', 36.7538, 3.0588, france).times.fajr;
    expect(a.getTime()).toBeLessThan(b.getTime());
  });

  it('trouve la prochaine prière, et le fajr du lendemain après l’isha', () => {
    const today = prayerTimes('2026-03-20', 36.7538, 3.0588, algerie);
    const tomorrow = prayerTimes(addDay('2026-03-20'), 36.7538, 3.0588, algerie);
    const afterDhuhr = new Date(today.times.dhuhr.getTime() + 60_000);
    expect(nextPrayer(today, tomorrow, afterDhuhr).name).toBe('asr');
    const afterSunrise = new Date(today.times.sunrise.getTime() + 60_000);
    expect(nextPrayer(today, tomorrow, afterSunrise).name).toBe('dhuhr');
    const late = new Date(today.times.isha.getTime() + 60_000);
    expect(nextPrayer(today, tomorrow, late)).toEqual({ name: 'fajr', at: tomorrow.times.fajr });
  });

  it('change de mois et d’année', () => {
    expect(addDay('2026-12-31')).toBe('2027-01-01');
    expect(addDay('2026-02-28')).toBe('2026-03-01');
  });
});

describe('qibla', () => {
  it('pointe vers le sud-est depuis Paris (~119°) et l’est depuis Alger', () => {
    expect(qiblaBearing(48.8566, 2.3522)).toBeCloseTo(119.2, 0);
    const alger = qiblaBearing(36.7538, 3.0588);
    expect(alger).toBeGreaterThan(95);
    expect(alger).toBeLessThan(110);
  });

  it('donne la distance jusqu’à La Mecque', () => {
    expect(distanceToKaaba(48.8566, 2.3522)).toBeGreaterThan(4400);
    expect(distanceToKaaba(48.8566, 2.3522)).toBeLessThan(4600);
    expect(distanceToKaaba(21.4225, 39.8262)).toBeLessThan(0.01);
  });
});
