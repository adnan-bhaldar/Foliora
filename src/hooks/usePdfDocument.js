import { useCallback, useEffect, useRef, useState } from 'react';
import { describePdfLoadError, openDocumentSource } from '../services/pdf/pdfDocumentService.js';
import { PdfSourceError } from '../services/pdf/sources/localPdfSource.js';

const EMPTY_DOC = { status: 'idle', progress: null, numPages: null, pageAspect: null, title: null, author: null };
const INITIAL_STATE = { status: 'idle', source: null, error: null, pendingName: null, doc: EMPTY_DOC };

const cleanText = (value) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 160) : null);

/**
 * status: 'idle' | 'reading' (checking the file) | 'ready' (file accepted) | 'error'
 * doc:    pdf.js loading state for the accepted file (progress, page count, metadata)
 */
export function usePdfDocument() {
  const [state, setState] = useState(INITIAL_STATE);
  const requestId = useRef(0);
  const sourceRef = useRef(null);

  const releaseCurrent = useCallback(() => {
    sourceRef.current?.release();
    sourceRef.current = null;
  }, []);

  // Free the object URL when the app unmounts.
  useEffect(() => releaseCurrent, [releaseCurrent]);

  const loadFile = useCallback(
    async (file) => {
      const id = ++requestId.current;
      releaseCurrent();
      setState({ ...INITIAL_STATE, status: 'reading', pendingName: file.name });

      try {
        const source = await openDocumentSource({ type: 'local', name: file.name, source: file });
        if (id !== requestId.current) {
          source.release();
          return { ok: false, aborted: true };
        }
        sourceRef.current = source;
        setState({ ...INITIAL_STATE, status: 'ready', source, doc: { ...EMPTY_DOC, status: 'loading', progress: 0 } });
        return { ok: true, source };
      } catch (error) {
        if (id !== requestId.current) return { ok: false, aborted: true };
        const message =
          error instanceof PdfSourceError
            ? error.message
            : 'Something went wrong while reading that file. Please try again.';
        setState({ ...INITIAL_STATE, status: 'error', error: message });
        return { ok: false, message };
      }
    },
    [releaseCurrent],
  );

  const fail = useCallback(
    (message) => {
      requestId.current += 1;
      releaseCurrent();
      setState({ ...INITIAL_STATE, status: 'error', error: message });
    },
    [releaseCurrent],
  );

  const reset = useCallback(() => {
    requestId.current += 1;
    releaseCurrent();
    setState(INITIAL_STATE);
  }, [releaseCurrent]);

  const patchDoc = useCallback((sourceId, patch) => {
    setState((previous) =>
      previous.source?.id === sourceId ? { ...previous, doc: { ...previous.doc, ...patch } } : previous,
    );
  }, []);

  // Called by the <Document> while pdf.js downloads and parses the file.
  const onDocumentProgress = useCallback((sourceId, { loaded, total }) => {
    if (!total) return;
    const progress = Math.min(1, loaded / total);
    setState((previous) => {
      if (previous.source?.id !== sourceId || previous.doc.status !== 'loading') return previous;
      if (Math.round(progress * 100) === Math.round((previous.doc.progress ?? 0) * 100)) return previous;
      return { ...previous, doc: { ...previous.doc, progress } };
    });
  }, []);

  const onDocumentLoaded = useCallback(
    async (sourceId, pdf) => {
      if (sourceRef.current?.id !== sourceId) return null;
      // The first page sets the proportions of the whole book.
      let pageAspect = 1 / 1.414;
      try {
        const firstPage = await pdf.getPage(1);
        const viewport = firstPage.getViewport({ scale: 1 });
        pageAspect = Math.min(2.5, Math.max(0.4, viewport.width / viewport.height));
      } catch {
        /* fall back to A4 proportions */
      }
      if (sourceRef.current?.id !== sourceId) return null;
      patchDoc(sourceId, { status: 'loaded', progress: 1, numPages: pdf.numPages, pageAspect });

      let title = null;
      let author = null;
      try {
        const { info } = await pdf.getMetadata();
        title = cleanText(info?.Title);
        author = cleanText(info?.Author);
      } catch {
        /* metadata is optional: the book still works without a title */
      }
      patchDoc(sourceId, { title, author });
      return { numPages: pdf.numPages, title, author };
    },
    [patchDoc],
  );

  const onDocumentError = useCallback(
    (sourceId, error) => {
      if (sourceRef.current?.id !== sourceId) return null;
      const message = describePdfLoadError(error, sourceRef.current.name);
      requestId.current += 1;
      releaseCurrent();
      setState({ ...INITIAL_STATE, status: 'error', error: message });
      return message;
    },
    [releaseCurrent],
  );

  return { ...state, loadFile, fail, reset, onDocumentProgress, onDocumentLoaded, onDocumentError };
}
