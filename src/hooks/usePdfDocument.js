import { useCallback, useRef, useState } from 'react';
import { openDocumentSource } from '../services/pdf/pdfDocumentService.js';
import { PdfSourceError } from '../services/pdf/sources/localPdfSource.js';

const INITIAL_STATE = { status: 'idle', source: null, error: null, pendingName: null };

export function usePdfDocument() {
  const [state, setState] = useState(INITIAL_STATE);
  const requestId = useRef(0);

  const loadFile = useCallback(async (file) => {
    const id = ++requestId.current;
    setState({ status: 'reading', source: null, error: null, pendingName: file.name });

    try {
      const source = await openDocumentSource({ type: 'local', name: file.name, source: file });
      if (id !== requestId.current) return { ok: false, aborted: true };
      setState({ status: 'ready', source, error: null, pendingName: null });
      return { ok: true, source };
    } catch (error) {
      if (id !== requestId.current) return { ok: false, aborted: true };
      const message =
        error instanceof PdfSourceError ? error.message : 'Something went wrong while reading that file. Please try again.';
      setState({ status: 'error', source: null, error: message, pendingName: null });
      return { ok: false, message };
    }
  }, []);

  const fail = useCallback((message) => {
    requestId.current += 1;
    setState({ status: 'error', source: null, error: message, pendingName: null });
  }, []);

  const reset = useCallback(() => {
    requestId.current += 1;
    setState(INITIAL_STATE);
  }, []);

  return { ...state, loadFile, fail, reset };
}
