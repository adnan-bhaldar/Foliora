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
