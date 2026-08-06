import { CardBack, CardFace } from "~/components/card";
import { REF_W } from "~/lib/constants";
import { hash01 } from "~/lib/random";
import type { Geometry } from "~/lib/table-layout";
import type { DeckCard, Motion, Placement } from "~/types";

interface TableCardProps {
  card: DeckCard;
  geo: Geometry;
  placement: Placement;
  motion: Motion;
  /** Settled and visible, so it may drift a little. */
  swaying: boolean;
  /** In the fan and available to be revealed — the only hover target. */
  pickable: boolean;
  /** What a click or Enter does, when the card is a target. */
  onActivate?: () => void;
  /** Describes that action for assistive tech. */
  label?: string;
  onHover?: (hovering: boolean) => void;
}

export function TableCard({
  card,
  geo,
  placement,
  motion,
  swaying,
  pickable,
  onActivate,
  label,
  onHover,
}: TableCardProps) {
  const k = geo.cardW / REF_W;
  const lifted = placement.hot || placement.focused;

  /* a hard outline cannot share the card's corner radius cleanly at every
     scale, so emphasis is depth and a warm glow instead */
  const depth = lifted
    ? `0 ${12 * k}px 0 var(--color-card-slab), 0 ${26 * k}px ${34 * k}px rgb(0 0 0 / 0.6)`
    : `0 ${12 * k}px 0 var(--color-card-slab), 0 ${18 * k}px ${30 * k}px rgb(0 0 0 / 0.5)`;
  const glow = placement.focused ? `, 0 0 ${30 * k}px rgb(232 183 63 / 0.45)` : "";

  return (
    <div
      className="absolute top-1/2 left-1/2 will-change-transform"
      style={{
        width: geo.cardW,
        height: geo.cardH,
        marginLeft: -geo.cardW / 2,
        marginTop: -geo.cardH / 2,
        zIndex: Math.round(placement.z),
        transform: `translate3d(${placement.x}px, ${placement.y}px, 0) rotate(${placement.r}deg) scale(${placement.s})`,
        transition: `transform ${motion.t}s ${motion.e} ${motion.d}s`,
      }}
    >
      <div
        className={`h-full w-full transition-shadow duration-200 ${
          swaying ? "motion-safe:animate-sway" : ""
        }`}
        style={{
          perspective: 900,
          animationDelay: `${-hash01(card.id) * 3.1}s`,
          animationDuration: placement.hot ? "1.4s" : "3.1s",
          borderRadius: 20 * k,
          boxShadow: `${depth}${glow}`,
        }}
      >
        <div
          role={onActivate ? "button" : undefined}
          tabIndex={onActivate ? 0 : -1}
          aria-label={onActivate ? label : undefined}
          onClick={onActivate}
          onKeyDown={
            onActivate
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onActivate();
                  }
                }
              : undefined
          }
          onMouseEnter={pickable ? () => onHover?.(true) : undefined}
          onMouseLeave={onHover ? () => onHover(false) : undefined}
          className={`focus-visible:outline-gold relative h-full w-full outline-none transform-3d focus-visible:outline-3 focus-visible:outline-offset-2 ${
            onActivate ? "cursor-pointer" : "cursor-default"
          }`}
          style={{
            transform: `rotateY(${placement.up ? 0 : 180}deg)`,
            transition: `transform ${motion.t}s var(--ease-glide) ${motion.d}s`,
            borderRadius: 20 * k,
          }}
        >
          <CardFace card={card} width={geo.cardW} />
          <CardBack width={geo.cardW} />
        </div>
      </div>
    </div>
  );
}
