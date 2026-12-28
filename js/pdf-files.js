// Opens PDFs with Mozilla's PDF.js. Open files are only held in memory, never saved,
// so they are gone once the page is closed or reloaded.

const open = new Map(); // piece id -> open PDF
let library;

async function loadLibrary() {
  library = await import('../vendor/pdfjs/pdf.min.mjs');
  library.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
}

// Throws if the file is not a readable PDF.
export async function readPdf(file) {
  if (!library) await loadLibrary();
  return library.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
}

export const getPdf = pieceId => open.get(pieceId);

export function closePdf(pieceId) {
  open.get(pieceId)?.destroy();
  open.delete(pieceId);
}

export function keepPdfOpen(pieceId, pdf) {
  closePdf(pieceId);
  open.set(pieceId, pdf);
}

export const closeAllPdfs = () => [...open.keys()].forEach(closePdf);
