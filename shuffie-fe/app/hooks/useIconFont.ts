import { useEffect, useState } from "react";

const ICON_FONT = "'Material Symbols Rounded'";
/** Any ligature in the font. The check below needs real glyph text. */
const PROBE_TEXT = "add";

/**
 * Two traps here, both learned the hard way:
 *
 *  - `document.fonts.check(spec)` with no second argument tests the string
 *    "BESbswy". An icon font contains no capital B/E/S, so it answers false
 *    forever. The test text has to be glyph text that is actually drawn.
 *  - Gating the element on "loaded" deadlocks: fonts load lazily, so a face
 *    nothing renders in is a face that never downloads, which never loads.
 *
 * So callers draw the glyph optimistically — `font-display: block` keeps it
 * invisible rather than showing the raw ligature name while it downloads —
 * and fall back to a plain character only once this returns false.
 */
export function useIconFont(): boolean {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let alive = true;

    const ready = () => {
      try {
        return document.fonts.check(`24px ${ICON_FONT}`, PROBE_TEXT);
      } catch {
        return true; /* can't tell: assume the font is fine */
      }
    };

    if (ready()) return;

    const poll = setInterval(() => {
      if (alive && ready()) clearInterval(poll);
    }, 250);
    const giveUp = setTimeout(() => {
      clearInterval(poll);
      if (alive && !ready()) setFailed(true);
    }, 4000);

    return () => {
      alive = false;
      clearInterval(poll);
      clearTimeout(giveUp);
    };
  }, []);

  return !failed;
}
