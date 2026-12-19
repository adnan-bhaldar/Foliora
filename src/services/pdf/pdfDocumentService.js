import { acquireLocalPdf } from './sources/localPdfSource.js';

// One acquirer per source type. A future remote source registers itself here
// ({ remote: acquireRemotePdf }) and returns the same shape, so nothing else changes.
const acquirers = {
  local: acquireLocalPdf,
};

let nextDocumentId = 1;

/**
 * Standardized document source returned for every origin:
 * { id, origin, name, size, lastModified, fileUrl, release() }
 */
export async function openDocumentSource(descriptor) {
  const acquire = acquirers[descriptor?.type];
  if (!acquire) {
    throw new Error(`Unsupported PDF source type: ${descriptor?.type}`);
  }
  const resolved = await acquire(descriptor);
  return { id: `pdf-${nextDocumentId++}`, ...resolved };
}

// Source-independent summary that UI components can show without caring where the PDF came from.
export function describeDocumentSource(documentSource) {
  return {
    name: documentSource.name,
    sizeBytes: documentSource.size ?? null,
    lastModified: documentSource.lastModified ?? null,
    origin: documentSource.origin,
  };
}

// Turns a pdf.js error into a sentence a person can act on.
export function describePdfLoadError(error, name) {
  switch (error?.name) {
    case 'PasswordException':
      return `“${name}” is password protected. Foliora can’t open protected PDFs yet. Save an unprotected copy and try again.`;
    case 'InvalidPDFException':
      return `“${name}” couldn’t be read. The file may be damaged, so try exporting it again.`;
    case 'MissingPDFException':
      return `“${name}” could not be found. Choose the file again.`;
    default:
      return `Something went wrong while opening “${name}”. Please try again or choose another PDF.`;
  }
}
