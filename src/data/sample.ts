import type { Book } from "../types";

const b = (
  id: string,
  title: string,
  authors: string[],
  isbn: string,
  status: Book["status"],
): Book => ({
  id,
  title,
  authors,
  isbn,
  status,
  format: "físico",
  source: "manual",
  cover: `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`,
});

export const sampleBooks: Book[] = [
  b("1", "Cien años de soledad", ["Gabriel García Márquez"], "9780060883287", "leído"),
  b("2", "El Principito", ["Antoine de Saint-Exupéry"], "9780156012195", "leído"),
  b("3", "1984", ["George Orwell"], "9780451524935", "leído"),
  b("4", "Ficciones", ["Jorge Luis Borges"], "9780802130303", "leído"),
  b("5", "Dune", ["Frank Herbert"], "9780441013593", "leído"),
  b("6", "El Hobbit", ["J. R. R. Tolkien"], "9780547928227", "leído"),
  b("7", "Pedro Páramo", ["Juan Rulfo"], "9780802132161", "quiero leer"),
  b("8", "Fahrenheit 451", ["Ray Bradbury"], "9781451673319", "quiero leer"),
  b("9", "Sapiens", ["Yuval Noah Harari"], "9780062316097", "quiero leer"),
  b("10", "Clean Code", ["Robert C. Martin"], "9780132350884", "quiero leer"),
  b("11", "Don Quijote de la Mancha", ["Miguel de Cervantes"], "9780060934347", "quiero leer"),
];
