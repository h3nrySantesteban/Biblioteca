export type Lang = "es" | "en";

const STORAGE_KEY = "biblioteca.lang";

// Zonas horarias de países hispanohablantes: sirven de respaldo cuando el
// navegador no declara un idioma reconocible.
const SPANISH_TZ = /^(America\/(Argentina|Bogota|Caracas|Lima|Santiago|Montevideo|Asuncion|La_Paz|Guayaquil|Mexico_City|Monterrey|Merida|Tijuana|Costa_Rica|Panama|Guatemala|El_Salvador|Tegucigalpa|Managua|Havana|Santo_Domingo|Puerto_Rico)|Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)/;

/** Idioma de la página según la ubicación/preferencias del usuario. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "es" || saved === "en") return saved;
  } catch {
    /* localStorage no disponible: se ignora */
  }

  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const l of langs) {
    const code = l?.toLowerCase() ?? "";
    if (code.startsWith("es")) return "es";
    if (code.startsWith("en")) return "en";
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (SPANISH_TZ.test(tz)) return "es";
  } catch {
    /* sin Intl: se usa el idioma por defecto */
  }
  return "en";
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignorar */
  }
}

export interface Copy {
  title: string;
  lead: string;
  points: { heading: string; text: string }[];
  cta: string;
  ctaHint: string;
}

export const copy: Record<Lang, Copy> = {
  es: {
    title:
      "Llegó fin de año y no sé cuántos libros leí este 2026. No quiero que me vuelva a pasar.",
    lead:
      "Mi Biblioteca es tu estantería digital: guardá lo que leíste, lo que querés leer, y llevá la cuenta sin esfuerzo.",
    points: [
      { heading: "Escaneá", text: "Apuntá la cámara al código de barras y el libro se carga solo." },
      { heading: "Organizá", text: "Marcá cada libro como leído o quiero leer." },
      { heading: "Mirá tu año", text: "Tus portadas en una estantería, siempre a la vista." },
    ],
    cta: "Ver mi biblioteca",
    ctaHint: "Proyecto de hackathon",
  },
  en: {
    title:
      "The year is ending and I have no idea how many books I read in 2026. I don't want that to happen again.",
    lead:
      "Mi Biblioteca is your digital bookshelf: keep track of what you've read and what you want to read, effortlessly.",
    points: [
      { heading: "Scan", text: "Point your camera at the barcode and the book fills itself in." },
      { heading: "Organize", text: "Mark each book as read or want to read." },
      { heading: "See your year", text: "Your covers on a shelf, always in view." },
    ],
    cta: "Open my library",
    ctaHint: "Hackathon project",
  },
};
