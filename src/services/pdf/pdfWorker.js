import { pdfjs } from 'react-pdf';

// Import this file once, before any <Document> is rendered.
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

const base = `${import.meta.env.BASE_URL}pdfjs/`;

// Must be a stable object (defined once) so react-pdf does not reload the document on every render.
export const PDF_DOCUMENT_OPTIONS = {
  cMapUrl: `${base}cmaps/`,
  cMapPacked: true,
  standardFontDataUrl: `${base}standard_fonts/`,
  iccUrl: `${base}iccs/`,
  wasmUrl: `${base}wasm/`,
};
