import type { CSSProperties } from "react";

import { REF_W } from "~/lib/constants";
import { clamp01 } from "~/lib/math";
import type { DeckCard } from "~/types";

/** Long names step down in size so three clamped lines still fit the well. */
function nameSize(name: string, hasImage: boolean): number {
  const t = clamp01((name.length - 14) / 36);
  return hasImage ? 26 - 5 * t : 34 - 13 * t;
}

const NAME_CLASS =
  "line-clamp-3 text-center text-balance font-bold tracking-[-0.01em] text-card-line";

export interface CardFaceProps {
  card: Pick<DeckCard, "name" | "image"> | null;
  width: number;
}

/**
 * Four content variants on one achromatic shell: artwork only, name only,
 * both, or empty. Every measurement is the reference value times k.
 */
export function CardFace({ card, width }: CardFaceProps) {
  const k = width / REF_W;
  const name = (card?.name ?? "").trim();
  const image = card?.image ?? null;
  const hasText = name.length > 0;
  const both = Boolean(image) && hasText;
  const long = name.length > 14;

  const nameStyle: CSSProperties = {
    fontSize: nameSize(name, Boolean(image)) * k,
    lineHeight: image ? (long ? 1.14 : 1.12) : 1.08,
  };

  return (
    <div
      className="bg-card-rim absolute inset-0 box-border backface-hidden"
      style={{ borderRadius: 20 * k, padding: 7 * k }}
    >
      <div
        className="border-card-line bg-card-face box-border flex h-full w-full flex-col"
        style={{
          borderRadius: 14 * k,
          borderWidth: Math.max(1, 3 * k),
          padding: 9 * k,
          gap: both ? 9 * k : 0,
        }}
      >
        {/* inner well: artwork, or the name when there is no artwork */}
        <div
          className="bg-card-well relative box-border flex min-h-0 flex-auto items-center justify-center overflow-hidden"
          style={{
            borderRadius: 8 * k,
            boxShadow: `inset 0 0 0 ${Math.max(1, 2 * k)}px rgb(0 0 0 / 0.55)`,
            padding: !image && hasText ? 20 * k : 0,
          }}
        >
          {image ? (
            <img
              src={image}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : hasText ? (
            <div className={NAME_CLASS} style={nameStyle}>
              {name}
            </div>
          ) : (
            <div
              className="text-card-line/30 tracking-[0.04em]"
              style={{ fontSize: 15 * k }}
            >
              empty card
            </div>
          )}
        </div>

        {/* a solid slab, never a translucent overlay on the artwork */}
        {both && (
          <div
            className="bg-card-rim flex-none"
            style={{
              borderRadius: 8 * k,
              padding: long ? `${11 * k}px ${13 * k}px` : `${12 * k}px ${14 * k}px`,
            }}
          >
            <div className={NAME_CLASS} style={nameStyle}>
              {name}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
