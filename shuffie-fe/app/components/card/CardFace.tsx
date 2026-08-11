import type { CSSProperties } from "react";

import { NAME_SLAB_H, REF_W } from "~/lib/constants";
import { clamp01 } from "~/lib/math";
import type { DeckCard } from "~/types";

function nameSize(name: string, hasImage: boolean): number {
  const t = clamp01((name.length - 14) / 36);
  return hasImage ? 26 - 5 * t : 34 - 13 * t;
}

const WELL_R = 8;

const NAME_CLASS =
  "text-center text-balance font-bold tracking-[-0.01em] text-card-line";

export interface CardFaceProps {
  card: Pick<DeckCard, "name" | "image"> | null;
  width: number;
  plain?: boolean;
}

export function CardFace({ card, width, plain = false }: CardFaceProps) {
  const k = width / REF_W;
  const name = (card?.name ?? "").trim();
  const image = card?.image ?? null;
  const hasText = name.length > 0;
  const both = Boolean(image) && hasText;
  const long = name.length > 14;

  const nameStyle: CSSProperties = {
    fontSize: nameSize(name, Boolean(image)) * k,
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
          justifyContent: image && !hasText ? "center" : undefined,
        }}
      >
        <div
          className="bg-card-well relative box-border flex items-center justify-center overflow-hidden"
          style={{
            borderRadius: WELL_R * k,
            boxShadow: `inset 0 0 0 ${Math.max(1, 2 * k)}px rgb(0 0 0 / 0.55)`,
            padding: !image && hasText ? 20 * k : 0,
            ...(image
              ? { flex: "none", width: "100%", aspectRatio: "1 / 1" }
              : { flex: "1 1 auto", minHeight: 0 }),
          }}
        >
          {image ? (
            <>
              {!plain && (
                <img
                  src={image}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="absolute inset-0 h-full w-full scale-110 object-cover"
                  style={{ filter: `blur(${12 * k}px) brightness(0.72)` }}
                />
              )}
              <img
                src={image}
                alt=""
                draggable={false}
                className="relative h-full w-full object-contain"
                style={{ borderRadius: WELL_R * k }}
              />
            </>
          ) : hasText ? (
            <div className={`${NAME_CLASS} line-clamp-3`} style={nameStyle}>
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

        {both && (
          <div
            className="bg-card-rim flex flex-none items-center justify-center"
            style={{
              borderRadius: WELL_R * k,
              height: NAME_SLAB_H * k,
              padding: long ? `0 ${13 * k}px` : `0 ${14 * k}px`,
            }}
          >
            <div className={`${NAME_CLASS} line-clamp-2`} style={nameStyle}>
              {name}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
