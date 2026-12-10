import { useMemo, useState } from "react";
import type { Book, BookStatus } from "./types";
import { sampleBooks } from "./data/sample";
import { Shelf } from "./components/Shelf";
import { supabase } from "./lib/supabase";

type Filter = "todos" | BookStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "leído", label: "Leídos" },
  { value: "quiero leer", label: "Quiero leer" },
];

export default function App() {
  const [books] = useState<Book[]>(sampleBooks);
  const [filter, setFilter] = useState<Filter>("todos");
  const [selected, setSelected] = useState<Book | null>(null);

  const visible = useMemo(
    () => (filter === "todos" ? books : books.filter((b) => b.status === filter)),
    [books, filter],
  );

  const count = (f: Filter) =>
    f === "todos" ? books.length : books.filter((b) => b.status === f).length;

  return (
    <div className="app">
      <header className="topbar">
        <h1>Mi Biblioteca</h1>
        <nav className="tabs" aria-label="Filtrar libros">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={filter === f.value ? "tab active" : "tab"}
              onClick={() => setFilter(f.value)}
            >
              {f.label} <span className="count">{count(f.value)}</span>
            </button>
          ))}
        </nav>
        <button className="add" disabled title="Próximamente: escanear ISBN">
          + Agregar libro
        </button>
        <button
          className="add"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.hash = "";
          }}
        >
          Salir
        </button>
      </header>

      <main>
        <Shelf books={visible} onSelect={setSelected} />
      </main>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <div className="detail" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h2>{selected.title}</h2>
            <p className="authors">{selected.authors.join(", ")}</p>
            <p>
              <span className={`badge ${selected.status === "leído" ? "read" : "want"}`}>
                {selected.status}
              </span>{" "}
              <span className="badge">{selected.format}</span>
            </p>
            {selected.isbn && <p className="meta">ISBN {selected.isbn}</p>}
            <button className="close" onClick={() => setSelected(null)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
