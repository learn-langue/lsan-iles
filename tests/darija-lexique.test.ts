import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Lesson } from '../src/domain/types';
import { fold } from '../src/domain/grading';

/**
 * Cohérence du lexique darija : les trois écritures d'un mot (chat avec 3/7/9, latin, arabe)
 * doivent dire la même chose. Ces règles ne remplacent pas la relecture par un locuteur natif,
 * mais elles attrapent les oublis mécaniques (lettre emphatique manquante, forme oubliée…).
 */

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /[\\/]n\d+[\\/].*\.json$/.test(p) ? [p] : [];
  });
}

const lessons: Lesson[] = walk('src/content/darija').map((f) => JSON.parse(readFileSync(f, 'utf8')));
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
/** Une lettre doublée (chadda) s'écrit une seule fois en arabe : on réduit les doublons. */
const single = (s: string) => s.toLowerCase().replace(/(.)\1+/gu, '$1');
const forms = (s: string) => s.split('/').map((x) => x.trim());

/** Correspondances latin → arabe qui doivent avoir le même nombre d'occurrences. */
const LETTERS: [string, RegExp, RegExp][] = [
  ['ʿ / ع', /ʿ/g, /ع/g],
  ['ḥ / ح', /ḥ/g, /ح/g],
  ['ṣ / ص', /ṣ/g, /ص/g],
  ['ṭ / ط', /ṭ/g, /ط/g],
  ['ḍ / ض', /ḍ/g, /ض/g],
  ['kh / خ', /kh/g, /خ/g],
  ['gh / غ', /gh/g, /غ/g],
  ['ch / ش', /ch/g, /ش/g],
  ['z / ز', /z/g, /ز/g],
  ['f / ف', /f/g, /ف/g],
  ['b / ب', /b/g, /ب/g],
  ['m / م', /m/g, /م/g],
];

describe('lexique darija', () => {
  it('contient des leçons', () => expect(lessons.length).toBeGreaterThan(0));

  for (const lesson of lessons) {
    describe(lesson.id, () => {
      for (const v of lesson.vocabulary) {
        const { chat = '', latin = '', ar = '' } = v;
        const where = `${v.id} « ${chat} »`;

        it(`${v.id} : chaque écriture est dans le bon alphabet`, () => {
          expect(latin, `${where} : pas de chiffres dans la forme latine`).not.toMatch(/[0-9]/);
          expect(chat, `${where} : la forme chat utilise 3/7/9, pas les lettres accentuées`).not.toMatch(/[ʿḥṣṭḍ؀-ۿ]/);
          expect(ar, `${where} : la forme arabe ne contient que de l'arabe`).not.toMatch(/[A-Za-z0-9]/);
          expect(ar, `${where} : la forme arabe est bien en arabe`).toMatch(/[؀-ۿ]/);
        });

        it(`${v.id} : chat et latin disent la même chose`, () => {
          expect(fold('darija', latin), where).toBe(fold('darija', chat));
          expect(count(chat, /3/g), `${where} : chaque 3 correspond à un ʿ`).toBe(count(latin, /ʿ/g));
          expect(count(chat, /7/g), `${where} : chaque 7 correspond à un ḥ`).toBeLessThanOrEqual(count(latin, /ḥ/g));
        });

        it(`${v.id} : latin et arabe ont les mêmes consonnes`, () => {
          const l = single(latin);
          const a = single(ar);
          for (const [name, re, reAr] of LETTERS) expect(count(a, reAr), `${where} : ${name} (latin « ${latin} », arabe « ${ar} »)`).toBe(count(l, re));
          // ق se dit souvent « g » en Algérie (nergod = نرقد) : q ≤ ق ≤ q + g.
          const q = count(l, /q/g);
          const g = count(l.replace(/gh/g, ''), /g/g);
          const qAr = count(a, /ق/g);
          expect(qAr >= q && qAr <= q + g, `${where} : q / ق (latin « ${latin} », arabe « ${ar} »)`).toBe(true);
        });

        it(`${v.id} : même découpage et même ponctuation dans les trois écritures`, () => {
          expect(forms(latin).length, `${where} : formes séparées par /`).toBe(forms(chat).length);
          expect(forms(ar).length, `${where} : formes séparées par /`).toBe(forms(chat).length);
          expect(count(ar, /،/g), `${where} : virgules`).toBe(count(chat, /,/g));
          expect(count(ar, /؟/g), `${where} : points d'interrogation`).toBe(count(chat, /\?/g));
          expect(count(ar, /…/g), `${where} : points de suspension`).toBe(count(chat, /…/g));
        });

        it(`${v.id} : les formes homme / femme annoncées existent`, () => {
          const gendered = /\((?:[^)]*\b)?(?:à un )?homme \/ (?:à une )?femme\)/.test(v.fr);
          if (gendered) {
            const fs = forms(chat);
            expect(fs.length, `${where} : la traduction annonce une forme homme et une forme femme`).toBeGreaterThanOrEqual(2);
            expect(new Set(fs.map((x) => fold('darija', x))).size, `${where} : les deux formes doivent différer`).toBe(fs.length);
          }
        });
      }

      it('les textes en écriture chat n’utilisent pas les lettres accentuées', () => {
        const bad: string[] = [];
        const visit = (o: unknown, path: string) => {
          if (!o || typeof o !== 'object') return;
          for (const [k, val] of Object.entries(o)) {
            if (k === 'chat' && typeof val === 'string' && /[ʿḥṣṭḍ؀-ۿ]/.test(val)) bad.push(`${path}.${k} : ${val}`);
            visit(val, `${path}.${k}`);
          }
        };
        visit(lesson, lesson.id);
        expect(bad).toEqual([]);
      });
    });
  }
});
