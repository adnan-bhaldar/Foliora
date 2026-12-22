import { useEffect, useState } from 'react';

const SINGLE_PAGE_BREAKPOINT = 720; // narrower than this: one page at a time
const TALL_SCREEN_LIMIT = 1100; // tablets held upright also read better one page at a time
const MAX_PAGE_WIDTH = 600;
const RESIZE_DEBOUNCE_MS = 160;

const EMPTY = { pageWidth: 0, pageHeight: 0, isPortrait: false };

/**
 * Measures the reading area and returns the largest page size that keeps the PDF's proportions
 * and fits inside it: two pages side by side when there is room, one page on phones and on
 * tablets held upright. Space is left under the book for the floating toolbar.
 */
export function useBookDimensions(containerRef, pageAspect) {
  const [dimensions, setDimensions] = useState(EMPTY);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const paddingX = width < 480 ? 16 : 40;
      // room under the book for its shadow, the gap and the toolbar
      const paddingY = height < 520 ? 92 : 124;
      const availableWidth = Math.max(0, width - paddingX);
      const availableHeight = Math.max(0, height - paddingY);
      const isPortrait = width < SINGLE_PAGE_BREAKPOINT || (width < TALL_SCREEN_LIMIT && height > width * 1.05);

      let pageHeight = isPortrait
        ? Math.min(availableHeight, availableWidth / pageAspect)
        : Math.min(availableHeight, availableWidth / (2 * pageAspect));
      let pageWidth = pageHeight * pageAspect;
      if (pageWidth > MAX_PAGE_WIDTH) {
        pageWidth = MAX_PAGE_WIDTH;
        pageHeight = pageWidth / pageAspect;
      }

      // Whole numbers keep text crisp and avoid re-creating the book for sub-pixel changes.
      const next = {
        pageWidth: Math.max(0, Math.floor(pageWidth / 2) * 2),
        pageHeight: Math.max(0, Math.floor(pageHeight / 2) * 2),
        isPortrait,
      };
      setDimensions((previous) =>
        previous.pageWidth === next.pageWidth &&
        previous.pageHeight === next.pageHeight &&
        previous.isPortrait === next.isPortrait
          ? previous
          : next,
      );
    };

    measure();
    let timer = 0;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, RESIZE_DEBOUNCE_MS);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [containerRef, pageAspect]);

  return dimensions;
}
