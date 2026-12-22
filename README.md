# Foliora

Read beyond the page. Foliora turns any PDF into a hardcover book you can read in your browser.
Everything runs on your device: PDFs are opened locally and never uploaded.

## Run it

```bash
npm install
npm run dev        # development server (http://localhost:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build locally (http://localhost:4173)
npm run lint       # check the code with ESLint
npm run lint:fix   # fix what ESLint can fix
```

Requires Node.js 20 or newer.

## How it is built

| Part          | Choice                                                                     |
| ------------- | -------------------------------------------------------------------------- |
| Framework     | React 19 with Vite, JavaScript                                             |
| Styling       | Tailwind CSS v4 plus custom CSS for the book (`src/styles/book.css`)       |
| PDF rendering | react-pdf (pdf.js)                                                         |
| Page turning  | react-pageflip (StPageFlip)                                                |
| Fonts         | Newsreader and Instrument Sans, self-hosted through `@fontsource-variable` |

## Project layout

```text
src/
  components/
    layout/   Header, Footer
    ui/       Button, IconButton, Tooltip, ThemeButton
    upload/   UploadScreen, DropZone, FileCard, BookPreview, HeroCover
    reader/   BookReader, BookPage, BookCover, BookToolbar, PageLoader, PasswordPrompt
  hooks/      usePdfDocument, useBookDimensions, useTheme
  services/pdf/
    pdfDocumentService.js   routes a document source to the right loader
    pdfWorker.js            pdf.js worker and support-file setup
    sources/localPdfSource.js
  utils/      bookPages, bookStack, renderWindow, themeTransition, pdfUtils
  styles/     index.css (design tokens, theme), book.css (book and toolbar), fonts.css
```

## Using your own font

Put the `.woff2` file in `src/assets/fonts/`, add an `@font-face` block (an example is in a comment at the
bottom of `src/styles/fonts.css`), then change `--font-serif` or `--font-sans` in `src/styles/index.css`.

## Adding PDFs from a URL later

The reader never sees a `File`. It only receives a standard document source:

```js
{
  (id, origin, name, size, lastModified, fileUrl, release());
}
```

To add URL support:

1. Create `src/services/pdf/sources/remotePdfSource.js` that validates the URL, checks that the server allows
   cross-origin reads (CORS), and returns that same object, with `fileUrl` set to the URL and `release()` doing
   nothing (or aborting a download).
2. Register it in `src/services/pdf/pdfDocumentService.js`: `const acquirers = { local: acquireLocalPdf, remote: acquireRemotePdf }`.
3. Add the "Open from URL" field to the upload screen and call `loadFile` with `{ type: 'remote', name, source: url }`.

Nothing in the reader needs to change.

## How it stays fast

Only the pages on screen, plus two on each side, hold a canvas. Every other page is blank paper, so a 1,000-page
PDF uses about as much memory as a 6-page one. See `src/utils/renderWindow.js`.

## Notes

- Keyboard: Left and Right arrow keys turn pages.
- PDFs up to 250 MB are accepted. Password-protected PDFs are supported.
- Respects the "reduce motion" setting: animations are removed and page turns are shortened.
