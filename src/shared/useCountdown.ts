import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Countdown with 50ms resolution, driven by a wall-clock deadline so it stays
 * accurate when the tab is throttled. Reusable by any game.
 */
export function useCountdown(initialSeconds: number, onEnd?: () => void) {
  const [remainingMs, setRemainingMs] = useState(initialSeconds * 1000);
  const [running, setRunning] = useState(false);
  const remainingRef = useRef(initialSeconds * 1000);
  const endAtRef = useRef(0);
  const onEndRef = useRef(onEnd);

  useEffect(() => {
    onEndRef.current = onEnd;
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, endAtRef.current - Date.now());
      remainingRef.current = left;
      setRemainingMs(left);
      if (left === 0) {
        setRunning(false);
        onEndRef.current?.();
      }
    }, 50);
    return () => clearInterval(id);
  }, [running]);

  /** Resume from the current remaining time. */
  const start = useCallback(() => {
    if (remainingRef.current <= 0) return;
    endAtRef.current = Date.now() + remainingRef.current;
    setRunning(true);
  }, []);

  const pause = useCallback(() => setRunning(false), []);

  /** Set the time to `seconds` and stop. */
  const reset = useCallback((seconds: number) => {
    remainingRef.current = seconds * 1000;
    setRemainingMs(seconds * 1000);
    setRunning(false);
  }, []);

  /** Set the time to `seconds` and start immediately. */
  const restart = useCallback((seconds: number) => {
    remainingRef.current = seconds * 1000;
    setRemainingMs(seconds * 1000);
    endAtRef.current = Date.now() + seconds * 1000;
    setRunning(true);
  }, []);

  return { remainingMs, running, start, pause, reset, restart };
}
