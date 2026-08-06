import { useCallback, useEffect, useRef } from "react";

/**
 * A bag of timeouts for choreographed animation. Everything scheduled is
 * dropped together — on unmount, or when a new sequence interrupts an old one.
 */
export function useTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  useEffect(() => clear, [clear]);

  return { after, clear };
}
