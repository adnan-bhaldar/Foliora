import { useEffect } from 'react';
import { Toaster } from 'sonner';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import UploadScreen from './components/upload/UploadScreen.jsx';
import { useTheme } from './hooks/useTheme.js';
import { usePdfDocument } from './hooks/usePdfDocument.js';
import { stripPdfExtension } from './utils/pdfUtils.js';

export default function App() {
  const theme = useTheme();
  const pdf = usePdfDocument();

  // The browser tab shows the document's own title while a book is open.
  const bookTitle = pdf.status === 'ready' ? (pdf.doc.title ?? stripPdfExtension(pdf.source.name)) : null;
  useEffect(() => {
    document.title = bookTitle ? `${bookTitle} | Foliora` : 'Foliora | Read beyond the page.';
  }, [bookTitle]);

  // overflow-clip: a turning page swings past the screen edge, and that must not add scroll height.
  return (
    <div className="relative flex min-h-dvh flex-col overflow-clip">
      <div className="ambient" aria-hidden="true" />
      <Header theme={theme} />
      <main className="flex-1">
        <UploadScreen pdf={pdf} />
      </main>
      <Footer />
      <Toaster
        position="top-right"
        theme={theme.theme}
        toastOptions={{
          style: {
            background: 'var(--surface-2)',
            color: 'var(--ink)',
            border: '1px solid var(--line)',
            fontFamily: 'var(--font-sans)',
            borderRadius: '16px',
          },
        }}
      />
    </div>
  );
}
