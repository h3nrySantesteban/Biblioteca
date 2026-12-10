import type { Book } from "../types";

export type BookDraft = Omit<Book, "id">;

/** Deja solo dígitos (y X final) y valida largo y dígito verificador. */
export function normalizeIsbn(raw: string): string | null {
  const s = raw.replace(/[\s-]/g, "").toUpperCase();

  if (/^\d{13}$/.test(s)) {
    const sum = [...s.slice(0, 12)].reduce((acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === Number(s[12]) ? s : null;
  }
  if (/^\d{9}[\dX]$/.test(s)) {
    const sum = [...s.slice(0, 9)].reduce((acc, d, i) => acc + Number(d) * (10 - i), 0);
    const check = (11 - (sum % 11)) % 11;
    return (check === 10 ? "X" : String(check)) === s[9] ? s : null;
  }
  return null;
}

const TIMEOUT_MS = 8000;

async function getJson(url: string): Promise<any | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

const httpsCover = (url?: string) => url?.replace(/^http:/, "https:").replace("&edge=curl", "");

async function fromGoogleBooks(isbn: string): Promise<BookDraft | null> {
  const data = await getJson(
    `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}&maxResults=1`,
  );
  const v = data?.items?.[0]?.volumeInfo;
  if (!v?.title) return null;
  return {
    title: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
    authors: v.authors ?? [],
    status: "quiero leer",
    format: "físico",
    source: "isbn",
    isbn,
    cover: httpsCover(v.imageLinks?.thumbnail),
    pages: v.pageCount || undefined,
    publisher: v.publisher,
  };
}

async function fromOpenLibrary(isbn: string): Promise<BookDraft | null> {
  const data = await getJson(
    `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
  );
  const v = data?.[`ISBN:${isbn}`];
  if (!v?.title) return null;
  return {
    title: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
    authors: (v.authors ?? []).map((a: { name: string }) => a.name),
    status: "quiero leer",
    format: "físico",
    source: "isbn",
    isbn,
    cover: v.cover?.medium ?? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
    pages: v.number_of_pages || undefined,
    publisher: v.publishers?.[0]?.name,
  };
}

/**
 * Busca el libro por ISBN: Open Library primero (sin cuota) y Google Books como respaldo.
 * Google Books sin API key comparte una cuota diaria global que suele agotarse (error 429).
 */
export async function lookupIsbn(isbn: string): Promise<BookDraft | null> {
  return (await fromOpenLibrary(isbn)) ?? (await fromGoogleBooks(isbn));
}
