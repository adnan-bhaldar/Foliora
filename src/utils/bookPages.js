/**
 * Turns a PDF page count into the list of physical pages the book needs.
 * With a hardcover, page 1 is the front cover and the last page is the back cover, so the
 * total must be even for the back cover to stand alone. When it isn't, one blank endpaper
 * is slipped in just before the last page (the PDF itself is never altered).
 */
export function buildBookPages(numPages) {
  const pages = Array.from({ length: numPages }, (_, index) => ({
    key: `pdf-${index + 1}`,
    type: 'pdf',
    pageNumber: index + 1,
  }));

  if (numPages === 1) {
    pages.push({ key: 'blank-back', type: 'blank' });
  } else if (numPages >= 3 && numPages % 2 === 1) {
    pages.splice(numPages - 1, 0, { key: 'blank-inner', type: 'blank' });
  }
  return pages;
}

/**
 * Where the book will land after a page turn. With a hardcover the cover and the back cover
 * are shown alone, so a turn from them moves by one page, and every other turn moves by two
 * (one spread). In single-page mode every turn moves by one page.
 */
export function getFlipTarget(current, forward, lastIndex, isPortrait) {
  if (isPortrait) {
    return forward ? Math.min(current + 1, lastIndex) : Math.max(current - 1, 0);
  }
  if (forward) {
    return current === 0 ? Math.min(1, lastIndex) : Math.min(current + 2, lastIndex);
  }
  if (current <= 1) return 0;
  return current >= lastIndex ? Math.max(lastIndex - 2, 0) : current - 2;
}

/**
 * Describes which PDF pages are showing. Blank endpapers have no PDF page number, so they are
 * left out. `label` reads "Page 4" or "Pages 4\u20135"; `short` is the compact form for small screens.
 */
export function describePages(pages, index, isPortrait) {
  const visible = [pages[index]];
  const showsSpread = !isPortrait && index > 0 && index < pages.length - 1;
  if (showsSpread) visible.push(pages[index + 1]);

  const numbers = visible.filter((page) => page?.type === 'pdf').map((page) => page.pageNumber);
  if (numbers.length === 0) return { label: 'Blank page', short: '\u2013' };
  if (numbers.length === 1) return { label: `Page ${numbers[0]}`, short: `${numbers[0]}` };
  const range = `${numbers[0]}\u2013${numbers[numbers.length - 1]}`;
  return { label: `Pages ${range}`, short: range };
}

/**
 * After the layout switches (for example a phone is turned sideways), a position that cannot start
 * a spread is moved back to the page that can: spreads always begin on an odd position.
 */
export function normalizeIndex(index, isPortrait, lastIndex) {
  if (isPortrait || index <= 0 || index >= lastIndex) return index;
  return index % 2 === 0 ? index - 1 : index;
}

/**
 * Which page positions are on screen when the book rests on `index`:
 * the cover and back cover show alone, every other position shows a spread of two pages.
 */
export function getVisibleRange(index, lastIndex, isPortrait) {
  const showsSpread = !isPortrait && index > 0 && index < lastIndex;
  return [index, showsSpread ? index + 1 : index];
}
