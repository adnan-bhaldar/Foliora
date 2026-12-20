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
