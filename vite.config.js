import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';

// pdf.js needs a few support files (fonts, colour profiles, character maps) at runtime.
// They are copied from node_modules so everything is served from your own site.
const pdfjsAssets = ['cmaps', 'standard_fonts', 'iccs', 'wasm'].map((folder) => ({
  src: `node_modules/pdfjs-dist/${folder}/*`,
  dest: `pdfjs/${folder}`,
}));

export default defineConfig({
  plugins: [react(), tailwindcss(), viteStaticCopy({ targets: pdfjsAssets })],
  build: {
    // The PDF engine is one large chunk by nature. It only downloads after a PDF is chosen.
    chunkSizeWarningLimit: 900,
  },
});
