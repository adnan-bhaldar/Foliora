import { Toaster } from 'sonner';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import UploadScreen from './components/upload/UploadScreen.jsx';
import { useTheme } from './hooks/useTheme.js';
import { usePdfDocument } from './hooks/usePdfDocument.js';

export default function App() {
  const theme = useTheme();
  const pdf = usePdfDocument();

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div className="ambient" aria-hidden="true" />
      <Header theme={theme} />
      <main className="flex-1">
        <UploadScreen pdf={pdf} />
      </main>
      <Footer />
      <Toaster
        position="bottom-center"
        theme={theme.resolved}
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
