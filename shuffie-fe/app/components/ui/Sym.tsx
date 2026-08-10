import { useIconFont } from "~/hooks/useIconFont";
import clsx from "clsx";

interface SymProps {
  /** Material Symbols ligature name, e.g. "arrow_back". */
  name: string;
  /** Any CSS length; numbers are pixels. */
  size?: number | string;
  /** Plain character to draw if the icon font never arrives. */
  fallback?: string;
  className?: string;
}

/** A Material Symbols glyph, with a graceful path for when the font fails. */
export function Sym({ name, size = 20, fallback, className }: SymProps) {
  const usable = useIconFont();

  if (!usable) {
    return fallback ? (
      <span className={clsx("leading-none", className)} style={{ fontSize: size }}>
        {fallback}
      </span>
    ) : (
      /* hold the space so the layout does not jump */
      <span className="inline-block" style={{ width: size, height: size }} />
    );
  }

  return (
    <span
      className={clsx("msym", className)}
      style={{ fontSize: size }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
