// Son « Victoire » du back-office : joué à chaque nouvelle commande, sur toutes les pages.
// Activé par défaut ; le bouton haut-parleur de la barre (et celui de la Salle de contrôle) le coupe.

const KEY = "ooble.admin.control.sound";
const SRC = "/sounds/nouvelle-commande.mp3";
const listeners = new Set<(on: boolean) => void>();

export function isSoundOn(): boolean {
  try { return localStorage.getItem(KEY) !== "off"; } catch { return true; }
}

export function setSoundOn(on: boolean): void {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* stockage indisponible */ }
  listeners.forEach((cb) => cb(on));
  if (on) playNewOrderSound(true);
}

export function onSoundChange(cb: (on: boolean) => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

let audio: HTMLAudioElement | null = null;
const get = () => {
  if (!audio && typeof Audio !== "undefined") { audio = new Audio(SRC); audio.preload = "auto"; audio.volume = 0.85; }
  return audio;
};

// Les navigateurs (Safari surtout) bloquent le son tant qu'on n'a pas touché la page :
// au premier toucher, on « déverrouille » le lecteur sans bruit.
let unlocked = false;
export function unlockSoundOnFirstTouch(): () => void {
  const unlock = () => {
    if (unlocked) return;
    const a = get(); if (!a) return;
    a.muted = true;
    a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; unlocked = true; }).catch(() => { a.muted = false; });
  };
  window.addEventListener("pointerdown", unlock, { capture: true });
  window.addEventListener("keydown", unlock, { capture: true });
  return () => { window.removeEventListener("pointerdown", unlock, { capture: true }); window.removeEventListener("keydown", unlock, { capture: true }); };
}

let last = 0;
/** Joue le son (au plus une fois toutes les 4 secondes, même si plusieurs commandes arrivent ensemble). */
export function playNewOrderSound(force = false): void {
  if (!force && !isSoundOn()) return;
  const now = Date.now();
  if (!force && now - last < 4000) return;
  last = now;
  const a = get(); if (!a) return;
  try { a.currentTime = 0; void a.play().catch(() => undefined); } catch { /* son indisponible */ }
}
