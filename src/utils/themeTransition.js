const DURATION_MS = 1000;
const EASING = 'cubic-bezier(0.6, 0.02, 0.2, 1)';
const SLANT = 130; // how far the turning edge leans from top to bottom, in px
const FOLD = 220; // width of the shadow cast ahead of the turning edge, in px

/**
 * Changes the theme as a page turn: the new theme sweeps across the screen like a sheet laid
 * down over the old one, with a soft shadow along its edge.
 *   direction 'forward' sweeps right to left (turning forward, used for dark)
 *   direction 'back'    sweeps left to right (turning back, used for light)
 * Browsers without View Transitions, or people who prefer reduced motion, just get the change.
 */
export function runThemeTransition(direction, apply) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduceMotion) {
    apply();
    return;
  }

  const width = window.innerWidth;
  const forward = direction === 'forward';

  const fold = document.createElement('div');
  fold.className = `theme-fold theme-fold--${direction}`;
  fold.setAttribute('aria-hidden', 'true');

  const transition = document.startViewTransition(() => {
    apply();
    document.body.appendChild(fold);
  });

  const cleanup = () => fold.remove();
  transition.finished.then(cleanup, cleanup);

  transition.ready
    .then(() => {
      const root = document.documentElement;
      const timing = { duration: DURATION_MS, easing: EASING, fill: 'both' };

      // The new theme is revealed through a slanted edge that travels across the screen.
      const reveal = forward
        ? [
            `polygon(${width}px 0px, 100% 0px, 100% 100%, ${width + SLANT}px 100%)`,
            `polygon(${-SLANT}px 0px, 100% 0px, 100% 100%, 0px 100%)`,
          ]
        : [
            `polygon(0px 0px, 0px 0px, ${-SLANT}px 100%, 0px 100%)`,
            `polygon(0px 0px, ${width + SLANT}px 0px, ${width}px 100%, 0px 100%)`,
          ];
      root.animate({ clipPath: reveal }, { ...timing, pseudoElement: '::view-transition-new(root)' });

      // The shadow band rides along the same edge.
      const travel = forward
        ? [`${width - FOLD}px 0px`, `${-SLANT - FOLD}px 0px`]
        : [`${-SLANT}px 0px`, `${width}px 0px`];
      root.animate(
        { translate: travel, opacity: [0, 1, 1, 0], offset: [0, 0.12, 0.85, 1] },
        { ...timing, pseudoElement: '::view-transition-group(theme-fold)' },
      );
    })
    .catch(() => {
      /* the transition was skipped: the theme has already changed */
    });
}
