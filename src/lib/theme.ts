/** Thème clair / sombre — mémorisé dans le localStorage. */
export type Theme = "light" | "dark";

const KEY = "ooble.theme";

/** Choix enregistré : clair, sombre, ou automatique (suit le téléphone). Rien d'enregistré : null. */
export type ThemePref = Theme | "auto";
export function getThemePref(): ThemePref | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "light" || v === "auto" ? v : null;
  } catch {
    return null;
  }
}
const systemDark = () => { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; } };
const resolve = (p: ThemePref) => (p === "auto" ? (systemDark() ? "dark" : "light") : p);

/** Thème du site et du back-office : clair tant que rien n'est choisi. */
export function getTheme(): Theme {
  return resolve(getThemePref() ?? "light");
}

/** Thème de l'app client : automatique tant que rien n'est choisi. */
export function getAppTheme(): Theme {
  return resolve(getThemePref() ?? "auto");
}

/** Suit les changements du téléphone (clair ↔ sombre) ; renvoie la désinscription. */
export function onSystemThemeChange(cb: () => void): () => void {
  try {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  } catch {
    return () => undefined;
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  // Le thème d'Ooble prime sur celui du téléphone (sinon iOS colore la barre d'état à sa façon).
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", theme);
}

const listeners = new Set<(t: Theme) => void>();

/** Être prévenu quand le thème change ailleurs (renvoie la désinscription). */
export function onThemeChange(cb: (t: Theme) => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function setThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    /* ignore */
  }
  applyResolved(document.documentElement.classList.contains("app-scope") ? getAppTheme() : getTheme());
}

export function setTheme(theme: Theme): void {
  setThemePref(theme);
}

/** Applique un thème déjà résolu (sans rien enregistrer) et prévient les abonnés. */
export function applyResolved(theme: Theme): void {
  // La couleur posée au démarrage (index.html) laisse la place à celle du nouveau thème.
  document.documentElement.style.backgroundColor = "";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1a1a1a" : "#ffffff");
  applyTheme(theme);
  listeners.forEach((cb) => cb(theme));
}

/** À appeler au démarrage pour éviter le flash. */
export function initTheme(): void {
  applyTheme(getTheme());
}
