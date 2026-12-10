# Biblioteca – Proyecto de hackathon

## Idea
Aplicación para almacenar los libros que ya leíste y los que querés leer. Incluye un módulo de carga/escaneo para no tener que ingresar los datos a mano.

## Participación
La hackathon es **individual**: el proyecto lo desarrolla una sola persona (se pensaba hacerlo en dupla, pero las reglas no lo permiten). Conviene recortar el alcance a lo que se pueda terminar solo.

## Módulo de carga de libros

### Vías de carga elegidas
1. **Escaneo de ISBN**: lectura del código de barras con la cámara (`@zxing/browser` o `html5-qrcode`; `BarcodeDetector` nativo solo en Chrome/Android) y consulta a Open Library y/o Google Books.
2. **Búsqueda asistida**: buscador por título y autor con autocompletado sobre las mismas APIs. Cubre ebooks y libros sin ISBN legible.
3. **Carga manual**: formulario completo; también fallback cuando las APIs no devuelven resultados (si había un ISBN, se pasa precargado).

### Pendiente / "veremos"
4. **Modelo de visión (LLM multimodal)**: foto de portada o de un estante completo, que devuelve título/autor en JSON. Solo si consiguen una API key. No se descarta, pero no es requisito.

### Descartado por ahora
- **OCR de portada** (Tesseract.js, Cloud Vision, Textract): poco confiable con tipografías de portada y reemplazable por la opción de visión.

## APIs de datos
- **Open Library API**: gratis, sin key, con portadas. Agrupa por obra (`work key`).
- **Google Books API**: gratis, mejor cobertura en español.

## Consideraciones sobre ebooks
- Cada formato tiene su propio ISBN (papel, ebook, audiolibro) y el ISBN del ebook no es obligatorio.
- Kindle autopublicado usa ASIN (propio de Amazon, no sirve en otras APIs).
- No hay código de barras físico que escanear en un ebook.
- Posibles vías extra para ebooks: importar EPUB (metadatos con `epub.js`), importar CSV de Goodreads, captura de pantalla (con la opción de visión).
- Conviene identificar el libro por título + autor, y dejar el ISBN como campo opcional/atajo.

## Diseño
Todas las vías devuelven el mismo objeto y pasan por una pantalla común de confirmación/edición antes de guardar. Así, agregar la opción de visión es sumar un proveedor más.

```
BookDraft {
  title, authors[], isbn?, cover?, pages?, publisher?,
  format: "físico" | "ebook" | "audiolibro",
  source: "isbn" | "búsqueda" | "manual" | "visión"
}
```

Estados de un libro: **leído** / **quiero leer**.

## Pendiente de definir
- Plataforma: web app (PWA) vs app móvil (React Native / Flutter).
- Stack y backend/almacenamiento.
- Alcance mínimo para la demo (¿modo estante como extra?).
