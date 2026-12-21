import { useEffect, useRef } from 'react';
import HeroCover from './HeroCover.jsx';

export default function BookPreview() {
  const stageRef = useRef(null);

  // The book turns slightly toward the pointer. No motion plays unless the person moves.
  useEffect(() => {
    const stage = stageRef.current;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!stage || reduceMotion.matches) return undefined;

    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        stage.style.setProperty('--ry', `${-28 + x * 22}deg`);
        stage.style.setProperty('--rx', `${8 - y * 14}deg`);
        stage.style.setProperty('--sheen', `${40 + x * 70}%`);
      });
    };

    // Only follow the pointer while the book is on screen, so it never competes with the reader.
    let listening = false;
    const setListening = (on) => {
      if (on === listening) return;
      listening = on;
      if (on) window.addEventListener('pointermove', onMove, { passive: true });
      else window.removeEventListener('pointermove', onMove);
    };
    const observer = new IntersectionObserver(([entry]) => setListening(entry.isIntersecting));
    observer.observe(stage);

    return () => {
      observer.disconnect();
      setListening(false);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="book-scene" aria-hidden="true">
      <div ref={stageRef} className="book-stage">
        <div className="book">
          <div className="book-face book-back" />
          <div className="book-face book-spine" />
          <div className="book-face book-edge" />
          <div className="book-face book-top" />
          <div className="book-face book-bottom" />
          <HeroCover />
        </div>
        <div className="book-shadow" />
      </div>
    </div>
  );
}
