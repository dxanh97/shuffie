import { useEffect, useRef, useState } from "react";

import type { StageBox } from "~/lib/table-layout";

const DEFAULT_BOX: StageBox = { w: 900, h: 460 };

/**
 * Measures an element with a ResizeObserver. Falls back to the default box
 * on the server and before the first observation, so layout maths never has
 * to guard against a zero-sized stage.
 */
export function useElementSize<T extends HTMLElement>(
  fallback: StageBox = DEFAULT_BOX,
) {
  const ref = useRef<T | null>(null);
  const [box, setBox] = useState<StageBox>(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ w: width, h: height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, box] as const;
}
