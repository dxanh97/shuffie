import { CARD_RATIO, REF_W } from "~/lib/constants";
import type { DeckCard } from "~/types";

import { CardBack } from "./CardBack";
import { CardFace } from "./CardFace";

interface CardProps {
  card: Pick<DeckCard, "name" | "image"> | null;
  width: number;
  faceUp?: boolean;
}

/** Both sides of a card, sized and ready to be positioned. */
export function Card({ card, width, faceUp = true }: CardProps) {
  const k = width / REF_W;
  return (
    <div
      className="relative transform-3d"
      style={{
        width,
        height: width * CARD_RATIO,
        transform: `rotateY(${faceUp ? 0 : 180}deg)`,
        borderRadius: 20 * k,
        boxShadow: `0 ${12 * k}px 0 var(--color-card-slab), 0 ${18 * k}px ${
          30 * k
        }px rgb(0 0 0 / 0.5)`,
      }}
    >
      <CardFace card={card} width={width} />
      <CardBack width={width} />
    </div>
  );
}
