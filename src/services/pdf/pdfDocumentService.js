import { acquireLocalPdf } from './sources/localPdfSource.js';

// One acquirer per source type. A future remote source registers itself here
// ({ remote: acquireRemotePdf }) and the rest of the app does not change.
const acquirers = {
  local: acquireLocalPdf,
};

export async function openDocumentSource(descriptor) {
  const acquire = acquirers[descriptor?.type];
  if (!acquire) {
    throw new Error(`Unsupported PDF source type: ${descriptor?.type}`);
  }
  return acquire(descriptor);
}

// Source-independent summary that UI components can show without caring where the PDF came from.
export function describeDocumentSource(documentSource) {
  return {
    name: documentSource.name,
    sizeBytes: documentSource.size ?? null,
    lastModified: documentSource.lastModified ?? null,
    origin: documentSource.type,
  };
}
