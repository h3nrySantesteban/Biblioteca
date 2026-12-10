import { useEffect, useRef, useState } from "react";
import type { Book } from "../types";
import { BookCover } from "./BookCover";

// Ancho de una portada + separación; debe coincidir con --book-w y --book-gap en CSS.
const BOOK_W = 128;
const GAP = 18;
const SHELF_PADDING = 48;

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

interface Props {
  books: Book[];
  onSelect: (book: Book) => void;
}

export function Shelf({ books, onSelect }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [perRow, setPerRow] = useState(5);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const usable = el.clientWidth - SHELF_PADDING * 2;
      setPerRow(Math.max(1, Math.floor((usable + GAP) / (BOOK_W + GAP))));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Siempre se muestran al menos 3 estantes, aunque estén vacíos.
  const rows = chunk(books, perRow);
  while (rows.length < 3) rows.push([]);

  return (
    <div className="bookcase" ref={ref}>
      {rows.map((row, i) => (
        <div className="shelf" key={i}>
          <div className="shelf-books">
            {row.map((book) => (
              <BookCover key={book.id} book={book} onSelect={onSelect} />
            ))}
          </div>
          <div className="plank" />
        </div>
      ))}
    </div>
  );
}
