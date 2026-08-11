import type { Placement, PlacementMap } from "~/types";
import { CARD_RATIO } from "./constants";
import { jitter } from "./random";

export interface StageBox {
  w: number;
  h: number;
}

/** Every position on the table, derived from the stage size alone. */
export interface Geometry {
  w: number;
  h: number;
  cardW: number;
  cardH: number;
  /** Centre of the draw pile, relative to the middle of the stage. */
  deckX: number;
  /** Centre of the discard pile. */
  pileX: number;
  /** Shared vertical centre of both piles. */
  pileY: number;
  /** Where the fan sits. */
  fanY: number;
  /** Radius of the circle the fan rides on. */
  radius: number;
  /** Widest the fan may get. */
  maxSpan: number;
  /** How far a hovered card slides out of the fan. */
  hoverLift: number;
  /** Scale of a card lifted out and being read. */
  focus: number;
}

export function computeGeometry({ w, h }: StageBox): Geometry {
  const cardW = Math.max(42, Math.min(118, w / 9.2));
  const cardH = cardW * CARD_RATIO;
  return {
    w,
    h,
    cardW,
    cardH,
    deckX: -w / 2 + cardW * 0.72 + 12,
    pileX: w / 2 - cardW * 0.72 - 12,
    pileY: -h * 0.28,
    fanY: h * 0.06,
    radius: Math.max(320, w * 0.74),
    maxSpan: Math.max(180, w - cardW - 26),
    hoverLift: cardH * 0.24,
    focus: Math.min(4, (h * 0.74) / cardH, (w * 0.62) / cardW),
  };
}

const LOOSE_CARD: Placement = { x: 0, y: 0, r: 0, s: 1, up: false, z: 500 };
const PILE_LIFT = 1200;

export interface PlacementInput {
  /** Face down at the draw pile, top of the stack first. */
  stock: string[];
  /** Fanned out across the table. */
  spread: string[];
  /** Out of play, oldest first. */
  pile: string[];
  /** The card lifted out and being read. */
  sel: string | null;
  /** The card the pointer or keyboard is resting on. */
  hover: string | null;
  /** True while the discard pile is spread open for inspection. */
  viewing: boolean;
  /** True while it is folding back up — open no longer, but still travelling. */
  collapsing: boolean;
  /** Mid-flight positions, which win over everything else. */
  overrides: Record<string, Partial<Placement>>;
  geo: Geometry;
}

/** Where every card belongs right now. Pure: the same input draws the same table. */
export function computePlacements({
  stock,
  spread,
  pile,
  sel,
  hover,
  viewing,
  collapsing,
  overrides,
  geo,
}: PlacementInput): PlacementMap {
  const { cardW, cardH, deckX, pileX, pileY, fanY, radius, maxSpan } = geo;
  const placements: PlacementMap = {};

  stock.forEach((id, i) => {
    const k = Math.min(stock.length - 1 - i, 16);
    placements[id] = {
      x: deckX + k * 0.3,
      y: pileY - k * 0.85,
      r: jitter(id, 2.2),
      s: 1,
      up: false,
      z: 100 + (stock.length - i),
    };
  });

  pile.forEach((id, i) => {
    const k = Math.min(i, 16);
    placements[id] = {
      x: pileX + k * 0.3,
      y: pileY - k * 0.85,
      r: jitter(id, 6),
      s: 1,
      z: (collapsing ? PILE_LIFT : 100) + i,
      up: true,
    };
  });

  /* the fan rides an arc of a large circle centred below the table */
  const n = spread.length;
  const want = Math.min(maxSpan, n * cardW * 0.66);
  const half =
    n <= 1
      ? 0
      : Math.min(38, (Math.asin(Math.min(1, want / 2 / radius)) * 180) / Math.PI);

  spread.forEach((id, i) => {
    const t = n <= 1 ? 0 : (i / (n - 1) - 0.5) * 2;
    const angle = t * half;
    const rad = (angle * Math.PI) / 180;
    const isHot = hover === id && sel === null;
    /* the nudge runs along the card's own long axis, so it stays wedged in */
    const out = isHot ? geo.hoverLift : 0;
    placements[id] = {
      x: Math.sin(rad) * radius + Math.sin(rad) * out,
      y: fanY + (radius - Math.cos(rad) * radius) * 0.42 - Math.cos(rad) * out,
      r: angle,
      s: isHot ? 1.04 : 1,
      up: false,
      z: 300 + i,
      hot: isHot,
    };
  });

  if (viewing && pile.length) {
    Object.assign(placements, spreadPile(pile, geo));
  }

  if (sel !== null && spread.includes(sel)) {
    placements[sel] = {
      x: 0,
      y: -cardH * 0.06,
      r: 0,
      s: geo.focus,
      up: true,
      z: 9000,
      focused: true,
    };
  }

  for (const [id, override] of Object.entries(overrides)) {
    placements[id] = { ...LOOSE_CARD, ...placements[id], ...override };
  }

  return placements;
}

/** The discard pile laid out as a grid, sized to whatever fits the stage. */
function spreadPile(pile: string[], geo: Geometry): PlacementMap {
  const { w, h, cardW, cardH } = geo;
  const n = pile.length;

  let cols = 1;
  let scale = 0;
  for (let c = 1; c <= Math.min(13, n); c++) {
    const rows = Math.ceil(n / c);
    const fit = Math.min(
      1,
      (w * 0.9) / (c * cardW * 1.1),
      (h * 0.82) / (rows * cardH * 1.2),
    );
    if (fit >= scale) {
      scale = fit;
      cols = c;
    }
  }

  const rows = Math.ceil(n / cols);
  const stepX = cardW * 1.1 * scale;
  const stepY = cardH * 1.2 * scale;

  const placements: PlacementMap = {};
  pile.forEach((id, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const inRow = Math.min(cols, n - row * cols);
    placements[id] = {
      x: (col - (inRow - 1) / 2) * stepX,
      y: (row - (rows - 1) / 2) * stepY,
      r: jitter(id, 2.2),
      s: scale,
      up: true,
      z: PILE_LIFT + i,
    };
  });
  return placements;
}
