import { useEffect } from "react";

import type { TableEngine } from "./useTableEngine";

/**
 * Table shortcuts. Deliberately re-bound on every render so the handler
 * always reads current state rather than a snapshot from mount.
 */
export function useTableKeyboard(engine: TableEngine) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (engine.viewing) {
        if (key === "escape" || key === "enter" || key === " " || key === "v") {
          e.preventDefault();
          engine.closePile();
        }
        return;
      }

      if (key === "v") {
        engine.openPile();
        return;
      }

      if (engine.sel !== null) {
        if (key === "d") engine.discardCard();
        else if (key === "escape" || key === "r") engine.returnCard();
        return;
      }

      if (key === "s") {
        engine.shuffleAndDeal(false);
      } else if (key === "r") {
        engine.shuffleAndDeal(true);
      } else if (key === "arrowleft" || key === "arrowright") {
        if (!engine.spread.length) return;
        e.preventDefault();
        engine.moveHover(key === "arrowright" ? 1 : -1);
      } else if ((key === "enter" || key === " ") && engine.hover !== null) {
        e.preventDefault();
        engine.pick(engine.hover);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
}
