import { useEffect, useState } from 'react';

const STAGE_PADDING_X = 40;
const STAGE_PADDING_Y = 150; // leaves room under the book for the floating toolbar
const SINGLE_PAGE_BREAKPOINT = 720;
const MAX_PAGE_WIDTH = 600;
const RESIZE_DEBOUNCE_MS = 160;

const EMPTY = { pageWidth: 0, pageHeight: 0, isPortrait: false };

/**
 * Measures the reading area and returns the largest page size that keeps the PDF's
 * proportions and fits comfortably: two pages side by side on wide screens, one page on narrow ones.
 */
export function useBookDimensions(containerRef, pageAspect) {
  const [dimensions, setDimensions] = useState(EMPTY);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      const availableWidth = Math.max(0, width - STAGE_PADDING_X);
      const availableHeight = Math.max(0, height - STAGE_PADDING_Y);
      const isPortrait = width < SINGLE_PAGE_BREAKPOINT;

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
