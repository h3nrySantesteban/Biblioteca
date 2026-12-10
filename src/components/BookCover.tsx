import { useState } from "react";
import type { Book } from "../types";

// Color estable por título, para las portadas generadas cuando no hay imagen.
function hueFromTitle(title: string): number {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

interface Props {
  book: Book;
  onSelect: (book: Book) => void;
}

export function BookCover({ book, onSelect }: Props) {
  const [failed, setFailed] = useState(false);
  const showImage = book.cover && !failed;
  const hue = hueFromTitle(book.title);

  return (
    <button
      className="book"
      onClick={() => onSelect(book)}
      title={`${book.title} — ${book.authors.join(", ")}`}
      aria-label={`${book.title}, ${book.authors.join(", ")}`}
    >
      {showImage ? (
        <img
          src={book.cover}
          alt={`Portada de ${book.title}`}
          loading="lazy"
          onError={() => setFailed(true)}
          // Open Library devuelve un GIF de 1x1 cuando no tiene portada.
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 1) setFailed(true);
          }}
        />
      ) : (
        <span
          className="book-fallback"
          style={{
            background: `linear-gradient(160deg, hsl(${hue} 45% 38%), hsl(${(hue + 40) % 360} 50% 22%))`,
          }}
        >
          <span className="fb-title">{book.title}</span>
          <span className="fb-author">{book.authors[0]}</span>
        </span>
      )}
      <span className="spine" aria-hidden="true" />
    </button>
  );
}
