import { CountBadge } from "~/components/ui";
import type { Geometry } from "~/lib/table-layout";

interface PileSlotsProps {
  geo: Geometry;
  /** Cards still in play: the draw pile plus whatever is fanned out. */
  inDeck: number;
  discarded: number;
  /** Changes on every discard, to replay the badge squash. */
  discardBump: number;
}

/** The two dashed outlines the piles sit in, each with its count tucked under. */
export function PileSlots({ geo, inDeck, discarded, discardBump }: PileSlotsProps) {
  const slots = [
    {
      key: "deck",
      x: geo.deckX,
      count: inDeck,
      tone: "accent",
      bump: 0,
      label: "In deck",
    },
    {
      key: "pile",
      x: geo.pileX,
      count: discarded,
      tone: "danger",
      bump: discardBump,
      label: "Discarded",
    },
  ] as const;

  return (
    <>
      {slots.map((slot) => (
        <div key={slot.key}>
          <div
            aria-hidden="true"
            className="border-cream/15 absolute z-1 border-3 border-dashed"
            style={{
              left: `calc(50% + ${slot.x}px)`,
              top: `calc(50% + ${geo.pileY}px)`,
              width: geo.cardW,
              height: geo.cardH,
              marginLeft: -geo.cardW / 2,
              marginTop: -geo.cardH / 2,
              borderRadius: geo.cardW * 0.1,
            }}
          />
          <div
            className="absolute z-60 -translate-x-1/2"
            style={{
              left: `calc(50% + ${slot.x}px)`,
              top: `calc(50% + ${geo.pileY + geo.cardH / 2 + 10}px)`,
            }}
          >
            <CountBadge
              count={slot.count}
              tone={slot.tone}
              bump={slot.bump}
              label={slot.label}
            />
          </div>
        </div>
      ))}
    </>
  );
}
