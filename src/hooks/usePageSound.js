import { useCallback, useEffect, useRef, useState } from 'react';
import { playPageTurn, readSoundPreference, saveSoundPreference } from '../utils/pageSound.js';

/** Sound on/off (remembered between visits) and a play function that respects it. */
export function usePageSound() {
  const [enabled, setEnabled] = useState(readSoundPreference);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const play = useCallback((options) => {
    if (enabledRef.current) playPageTurn(options);
  }, []);

  const toggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    saveSoundPreference(next);
    // Turning it on plays a sample, so you can hear that it works.
    if (next) playPageTurn({ heavy: false, duration: 0.7 });
  }, [enabled]);

  return { enabled, toggle, play };
}
