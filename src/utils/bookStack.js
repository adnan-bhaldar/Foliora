const PAPER_TONES = ['#f4eedf', '#d8cfb8'];
const LAYER_STEP = 1.5;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// A stack of paper edges drawn as layered box-shadows, so the thickness costs no extra elements.
function paperEdges(thickness, direction) {
  const layers = Math.round(thickness / LAYER_STEP);
  if (layers < 1) return 'none';
  return Array.from({ length: layers }, (_, index) => {
    const step = index + 1;
    return `${direction * step * LAYER_STEP}px ${step * 0.9}px 0 ${PAPER_TONES[index % 2]}`;
  }).join(', ');
}

/**
 * Splits the book's total paper thickness between the left and right stacks
 * according to how far through the book the reader is.
 */
export function buildPaperStack({ numPages, pageIndex, lastIndex }) {
  const total = clamp(numPages * 0.4, 3, 20);
  let leftShare = 0;
  if (lastIndex > 0 && pageIndex > 0) {
    leftShare = pageIndex >= lastIndex ? 1 : clamp(pageIndex / lastIndex, 0.08, 0.92);
  }
  return {
    left: paperEdges(total * leftShare, -1),
    right: paperEdges(total * (1 - leftShare), 1),
  };
}
