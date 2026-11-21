import { useEffect, useState } from 'react';

/** Événement Chrome/Android « installer l'appli » (non standard, absent des types DOM). */
interface InstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((l) => l()); });
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  // Les iPad récents se présentent comme un Mac : on les reconnaît à l'écran tactile.
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
}

/** Safari est le seul navigateur iOS qui propose « Sur l'écran d'accueil » partout. */
function isIosSafari(): boolean {
  return isIos() && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
}

const DISMISS_KEY = 'lsan-iles:install-hint-dismissed';
function readDismissed(): boolean {
  try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
}

function useInstallPrompt() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((x) => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return deferred;
}

function ShareIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="inline h-5 w-5 -translate-y-0.5 text-sky-600 dark:text-sky-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12M8 7l4-4 4 4" /><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
    </svg>
  );
}

/** Étapes d'installation sur iPhone / iPad. */
export function IosSteps() {
  const ipad = /iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return (
    <ol className="space-y-2 text-[15px]">
      {!isIosSafari() && isIos() && (
        <li className="rounded-xl bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-950 dark:text-amber-100">Ouvre d'abord cette page dans <b>Safari</b> : c'est le navigateur qui gère le mieux l'installation sur iPhone.</li>
      )}
      <li className="flex gap-3"><Step n={1} /><span>Touche le bouton <b>Partager</b> <ShareIcon /> {ipad ? 'en haut à droite' : 'en bas de l’écran'}.</span></li>
      <li className="flex gap-3"><Step n={2} /><span>Fais défiler et choisis <b>« Sur l’écran d’accueil »</b> <span className="rounded border border-stone-300 px-1 text-sm dark:border-stone-600">＋</span>.</span></li>
      <li className="flex gap-3"><Step n={3} /><span>Touche <b>Ajouter</b>. L’icône Lsan·Iles apparaît : l’appli s’ouvre en plein écran et marche hors ligne.</span></li>
    </ol>
  );
}

function Step({ n }: { n: number }) {
  return <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-white">{n}</span>;
}

/** Carte d'installation sur l'accueil : seulement si l'appli n'est pas déjà installée. */
export function InstallHint() {
  const prompt = useInstallPrompt();
  const [dismissed, setDismissed] = useState(readDismissed);
  if (dismissed || isStandalone()) return null;
  const ios = isIos();
  if (!ios && !prompt) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch { /* navigation privée */ }
    setDismissed(true);
  };

  return (
    <section className="card relative overflow-hidden p-4">
      <button onClick={dismiss} aria-label="Masquer" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800">✕</button>
      <div className="flex items-center gap-3 pr-8">
        <img src="./apple-touch-icon.png" alt="" className="h-12 w-12 rounded-xl shadow-sm" />
        <div>
          <p className="font-extrabold">Installe l'appli sur ton {ios ? (/iPad/.test(navigator.userAgent) ? 'iPad' : 'iPhone') : 'téléphone'}</p>
          <p className="text-sm text-stone-500">Plein écran, hors ligne, et ta progression est mieux protégée.</p>
        </div>
      </div>
      <div className="mt-3">
        {ios ? <IosSteps /> : (
          <button className="btn-primary w-full" onClick={async () => { await prompt!.prompt(); await prompt!.userChoice; deferred = null; setDismissed(true); }}>Installer</button>
        )}
      </div>
    </section>
  );
}

/** Bloc « Installer l'appli » des réglages : toujours visible, avec l'état actuel. */
export function InstallSettings() {
  const prompt = useInstallPrompt();
  const standalone = isStandalone();
  return (
    <section className="card space-y-3 p-4">
      <h2 className="font-extrabold">📲 Appli sur le téléphone</h2>
      {standalone ? (
        <p className="text-sm text-stone-500">✅ Tu utilises l'appli installée. Elle marche hors ligne et se met à jour toute seule quand tu as du réseau.</p>
      ) : isIos() ? (
        <>
          <p className="text-sm text-stone-500">Sur iPhone et iPad, l'appli s'installe depuis Safari, sans passer par l'App Store :</p>
          <IosSteps />
          <p className="text-xs text-stone-400">Bon à savoir : l'appli installée a sa propre mémoire, séparée de Safari. Pour garder la progression faite ici, exporte une sauvegarde ci-dessous puis importe-la dans l'appli.</p>
        </>
      ) : prompt ? (
        <button className="btn-primary w-full" onClick={async () => { await prompt.prompt(); await prompt.userChoice; deferred = null; }}>Installer l'appli</button>
      ) : (
        <p className="text-sm text-stone-500">Sur iPhone : ouvre ce site dans Safari, puis Partager → « Sur l'écran d'accueil ». Sur Android : menu ⋮ de Chrome → « Installer l'application ».</p>
      )}
    </section>
  );
}
