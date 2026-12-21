/**
 * Tracks which book pages currently need real content (the visible pages plus a few neighbours).
 *
 * It is a tiny external store on purpose: react-pageflip must always receive the same page
 * elements, otherwise it reloads every page. Each page subscribes here and re-renders itself,
 * so a page gaining or losing its canvas never involves the flip engine.
 */
export function createRenderWindow() {
  let range = { needStart: 0, needEnd: 0, warmStart: 1, warmEnd: 0 };
  const listeners = new Set();

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isRendered(index) {
      const { needStart, needEnd, warmStart, warmEnd } = range;
      return (index >= needStart && index <= needEnd) || (index >= warmStart && index <= warmEnd);
    },
    set(next) {
      if (
        next.needStart === range.needStart &&
        next.needEnd === range.needEnd &&
        next.warmStart === range.warmStart &&
        next.warmEnd === range.warmEnd
      ) {
        return;
      }
      range = next;
      listeners.forEach((listener) => listener());
    },
  };
}
