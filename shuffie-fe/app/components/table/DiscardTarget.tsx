import { cardCount } from "~/lib/format";
import type { Geometry } from "~/lib/table-layout";

interface DiscardTargetProps {
  geo: Geometry;
  count: number;
  onOpen: () => void;
}

/** The discard pile is a target: click it to read what is out of play. */
export function DiscardTarget({ geo, count, onOpen }: DiscardTargetProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Look through ${cardCount(count)} out of play`}
      className="focus-visible:outline-gold absolute z-400 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
      style={{
        left: `calc(50% + ${geo.pileX}px)`,
        top: `calc(50% + ${geo.pileY}px)`,
        width: geo.cardW * 1.5,
        height: geo.cardH * 1.5 + 40,
        marginLeft: -geo.cardW * 0.75,
        marginTop: -geo.cardH * 0.75,
        borderRadius: geo.cardW * 0.2,
      }}
    />
  );
}
