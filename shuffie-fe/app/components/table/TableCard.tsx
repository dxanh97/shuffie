import type { CSSProperties } from "react";
import clsx from "clsx";

import { CardBack, CardFace } from "~/components/card";
import { REF_W } from "~/lib/constants";
import { hash01 } from "~/lib/random";
import type { Geometry } from "~/lib/table-layout";
import type { DeckCard, Motion, Placement } from "~/types";

const MAX_RENDER_SCALE = 3;
const SWAY_LIFT = 2;

interface TableCardProps {
  card: DeckCard;
  geo: Geometry;
  placement: Placement;
  motion: Motion;
  /** Settled and visible, so it may drift a little. */
  swaying: boolean;
  /** In the fan and available to be revealed — the only hover target. */
  selectable: boolean;
  /** Big deck: skip the oversized texture, which does not fit in GPU memory. */
  lightweight: boolean;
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
  selectable,
  lightweight,
  onActivate,
  label,
  onHover,
}: TableCardProps) {
  const renderScale = lightweight
    ? 1
    : Math.min(Math.max(geo.focus, 1), MAX_RENDER_SCALE);
  const renderW = geo.cardW * renderScale;
  const renderH = geo.cardH * renderScale;

  const k = renderW / REF_W;
  const lifted = placement.hot || placement.focused;

  const depth = lifted
    ? `0 ${12 * k}px 0 var(--color-card-slab), 0 ${26 * k}px ${34 * k}px rgb(0 0 0 / 0.6)`
    : `0 ${12 * k}px 0 var(--color-card-slab), 0 ${18 * k}px ${30 * k}px rgb(0 0 0 / 0.5)`;
  const glow = placement.focused ? `, 0 0 ${30 * k}px rgb(232 183 63 / 0.45)` : "";

  /* Deliberately no will-change: it pins every card to its own compositor
     layer for the whole session, and a big deck exhausts GPU memory that way.
     The browser promotes a card on its own while its transition runs. */
  return (
    <div
      className="absolute top-1/2 left-1/2"
      style={{
        width: renderW,
        height: renderH,
        marginLeft: -renderW / 2,
        marginTop: -renderH / 2,
        zIndex: Math.round(placement.z),
        transform: `translate3d(${placement.x}px, ${placement.y}px, 0) rotate(${placement.r}deg) scale(${placement.s / renderScale})`,
        transition: `transform ${motion.t}s ${motion.e} ${motion.d}s`,
      }}
    >
      <div
        className={clsx(
          "h-full w-full transition-shadow duration-200",
          swaying && "motion-safe:animate-sway",
        )}
        style={
          {
            perspective: 900 * renderScale,
            "--sway-lift": `${SWAY_LIFT * renderScale}px`,
            "--ring-w": `${3 * renderScale}px`,
            "--ring-offset": `${2 * renderScale}px`,
            animationDelay: `${-hash01(card.id) * 3.1}s`,
            animationDuration: placement.hot ? "1.4s" : "3.1s",
            borderRadius: 20 * k,
            boxShadow: `${depth}${glow}`,
          } as CSSProperties
        }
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
          onMouseEnter={selectable ? () => onHover?.(true) : undefined}
          onMouseLeave={onHover ? () => onHover(false) : undefined}
          className={clsx(
            "card-ring relative h-full w-full outline-none transform-3d",
            onActivate ? "cursor-pointer" : "cursor-default",
          )}
          style={{
            transform: `rotateY(${placement.up ? 0 : 180}deg)`,
            transition: `transform ${motion.t}s var(--ease-glide) ${motion.d}s`,
            borderRadius: 20 * k,
          }}
        >
          <CardFace
            card={card}
            width={renderW}
            plain={lightweight && !placement.focused}
          />
          <CardBack width={renderW} />
        </div>
      </div>
    </div>
  );
}
