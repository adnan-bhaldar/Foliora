import { formatBytes } from '../../../utils/pdfUtils.js';

export const MAX_PDF_BYTES = 250 * 1024 * 1024;

const PDF_SIGNATURE = '%PDF-';
const MIN_CHECK_MS = 450;

export class PdfSourceError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'PdfSourceError';
    this.code = code;
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hasPdfExtension = (name) => /\.pdf$/i.test(name);

export function validateLocalFile(file) {
  if (!(file instanceof File)) {
    throw new PdfSourceError('That doesn’t look like a file. Please choose a PDF.', 'not-a-file');
  }
  if (file.type !== 'application/pdf' && !hasPdfExtension(file.name)) {
    throw new PdfSourceError(`“${file.name}” isn’t a PDF. Choose a file that ends in .pdf.`, 'wrong-type');
  }
  if (file.size === 0) {
    throw new PdfSourceError(`“${file.name}” is empty. Choose a PDF that has pages in it.`, 'empty');
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new PdfSourceError(
      `“${file.name}” is ${formatBytes(file.size)}. Foliora opens PDFs up to ${formatBytes(MAX_PDF_BYTES)}.`,
      'too-large',
    );
  }
}

// A real PDF starts with "%PDF-" somewhere in its first kilobyte.
async function hasPdfSignature(file) {
  const head = await file.slice(0, 1024).arrayBuffer();
  return new TextDecoder('latin1').decode(head).includes(PDF_SIGNATURE);
}

/**
 * Turns a local descriptor { type: 'local', name, source: File } into a standardized,
 * validated document source: { origin, name, size, lastModified, fileUrl, release }.
 * The reader only ever sees fileUrl, so it never needs to know a File was involved.
 * Call release() when the document is no longer needed to free the object URL.
 */
export async function acquireLocalPdf(descriptor) {
  const file = descriptor.source;
  validateLocalFile(file);

  const [validSignature] = await Promise.all([hasPdfSignature(file), wait(MIN_CHECK_MS)]);
  if (!validSignature) {
    throw new PdfSourceError(
      `“${file.name}” has a .pdf name but isn’t a valid PDF. It may be damaged, so try exporting it again.`,
      'bad-signature',
    );
  }

  const fileUrl = URL.createObjectURL(file);
  return {
    origin: 'local',
    name: file.name,
    size: file.size,
    lastModified: file.lastModified,
    fileUrl,
    release: () => URL.revokeObjectURL(fileUrl),
  };
}
