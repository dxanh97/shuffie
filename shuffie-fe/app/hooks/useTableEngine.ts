import { useMemo, useState } from "react";

import { EASE_BACK, EASE_GLIDE, EASE_TOSS } from "~/lib/constants";
import { fisherYates, jitter, riffle } from "~/lib/random";
import { computePlacements, type Geometry } from "~/lib/table-layout";
import type { Motion, MotionMap, Placement, PlacementMap, SfxKind } from "~/types";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";
import { useTimers } from "./useTimers";

type Overrides = Record<string, Partial<Placement>>;

const DEFAULT_MOTION: Motion = { d: 0, t: 0.4, e: EASE_BACK };

/** Give every id in `list` the same kind of motion. */
const motionFor = (
  list: string[],
  fn: (index: number, id: string) => Motion,
): MotionMap => {
  const map: MotionMap = {};
  list.forEach((id, i) => (map[id] = fn(i, id)));
  return map;
};

export interface TableEngine {
  stock: string[];
  spread: string[];
  pile: string[];
  sel: string | null;
  hover: string | null;
  viewing: boolean;
  busy: boolean;
  started: boolean;
  /** Bumps on every discard, to retrigger the count animation. */
  discardCount: number;
  placements: PlacementMap;
  motion: MotionMap;
  motionOf: (id: string) => Motion;
  canShuffle: boolean;
  isSwaying: (id: string) => boolean;
  hoverTo: (id: string | null) => void;
  moveHover: (delta: number) => void;
  pick: (id: string) => void;
  returnCard: () => void;
  discardCard: () => void;
  openPile: () => void;
  closePile: () => void;
  shuffleAndDeal: (rakeInDiscards: boolean) => void;
}

/**
 * Owns everything that happens on the table: which cards are where, how they
 * travel between those places, and the timed sequences that shuffle and deal.
 */
export function useTableEngine(
  cardIds: string[],
  geo: Geometry,
  play: (kind: SfxKind) => void,
): TableEngine {
  const [stock, setStock] = useState<string[]>(() => fisherYates(cardIds));
  const [spread, setSpread] = useState<string[]>([]);
  const [pile, setPile] = useState<string[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Overrides>({});
  const [motion, setMotion] = useState<MotionMap>({});
  const [viewing, setViewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const [discardCount, setDiscardCount] = useState(0);

  const { after, clear } = useTimers();

  /* one factor shortens every duration when the player asked for less motion */
  const K = usePrefersReducedMotion() ? 0.35 : 1;

  const placements = useMemo(
    () =>
      computePlacements({ stock, spread, pile, sel, hover, viewing, overrides, geo }),
    [stock, spread, pile, sel, hover, viewing, overrides, geo],
  );

  /* --------------------------- pointer focus --------------------------- */

  /** Hover retargets with its own snappy timing, ignoring any deal stagger. */
  const hoverTo = (id: string | null) => {
    if (hover === id) return;
    const touched = [hover, id].filter((x): x is string => x !== null);
    setMotion((m) => ({
      ...m,
      ...motionFor(touched, () => ({ d: 0, t: 0.11 * K, e: EASE_GLIDE })),
    }));
    setHover(id);
  };

  const moveHover = (delta: number) => {
    if (!spread.length) return;
    const i = hover === null ? -1 : spread.indexOf(hover);
    const next = i < 0 ? 0 : Math.min(spread.length - 1, Math.max(0, i + delta));
    hoverTo(spread[next]);
  };

  /* ---------------------------- discard pile ---------------------------- */

  const openPile = () => {
    if (busy || sel !== null || !pile.length) return;
    setMotion((m) => ({
      ...m,
      ...motionFor(pile, (i) => ({
        d: Math.min(i, 26) * 0.016 * K,
        t: 0.46 * K,
        e: EASE_BACK,
      })),
    }));
    setViewing(true);
    play("slide");
  };

  const closePile = () => {
    if (!viewing) return;
    const n = pile.length;
    setMotion((m) => ({
      ...m,
      ...motionFor(pile, (i) => ({
        d: Math.min(n - 1 - i, 26) * 0.012 * K,
        t: 0.4 * K,
        e: EASE_BACK,
      })),
    }));
    setViewing(false);
    play("deal");
  };

  /* ------------------------------ the deal ------------------------------ */

  const dealAll = (order: string[]) => {
    const step = Math.min(0.05, 1.1 / Math.max(1, order.length));
    setStock([]);
    setSpread(order);
    setMotion(motionFor(order, (i) => ({ d: i * step * K, t: 0.5 * K, e: EASE_BACK })));
    order.forEach((_, i) => {
      if (i % 2 === 0) after(i * step * 1000, () => play("deal"));
    });
    after(order.length * step * 1000 + 420, () => setBusy(false));
  };

  const shuffleAndDeal = (rakeInDiscards: boolean) => {
    if (busy) return;
    clear();
    setBusy(true);
    setStarted(true);
    setHover(null);
    setSel(null);
    setViewing(false);

    const airborne = Object.keys(overrides).filter((id) => !pile.includes(id));
    const gathered = [...spread, ...airborne, ...stock];
    /* the gather happens face down, so a real shuffle here stays invisible;
       the riffles that follow are the part the player actually reads */
    const all = fisherYates(rakeInDiscards ? [...gathered, ...pile] : gathered);
    if (!all.length) {
      setBusy(false);
      return;
    }

    setOverrides({});
    setSpread([]);
    if (rakeInDiscards) setPile([]);
    setStock(all);
    setMotion(
      motionFor(all, (i) => ({
        d: Math.min(i, 40) * 0.005 * K,
        t: 0.4 * K,
        e: EASE_BACK,
      })),
    );
    play("slide");

    const { cardW, deckX, pileY } = geo;
    let clock = 400 * K;
    let order = all;

    for (let pass = 0; pass < 2; pass++) {
      const current = order;
      const { out, mid } = riffle(current);

      /* split the pack into two leaning halves … */
      after(clock, () => {
        const split: Overrides = {};
        current.forEach((id, i) => {
          const side = i < mid ? -1 : 1;
          const k = Math.min(i < mid ? i : i - mid, 18);
          split[id] = {
            x: deckX + side * cardW * 0.6,
            y: pileY - k * 0.7,
            r: side * 8 + jitter(id, 3),
            s: 1,
            up: false,
            z: 200 + i,
          };
        });
        setOverrides(split);
        setMotion(
          motionFor(current, (i) => ({
            d: (i % 24) * 0.004 * K,
            t: 0.22 * K,
            e: EASE_GLIDE,
          })),
        );
        play("riffle");
      });

      /* … then let them fall back together in the interleaved order */
      after(clock + 250 * K, () => {
        setOverrides({});
        setStock(out);
        setMotion(
          motionFor(out, (i) => ({
            d: Math.min(i, 46) * 0.005 * K,
            t: 0.3 * K,
            e: EASE_BACK,
          })),
        );
        play("riffle");
        after(70, () => play("riffle"));
      });

      order = out;
      clock += 560 * K;
    }

    after(clock, () => dealAll(order));
  };

  /* ------------------------------ one card ------------------------------ */

  /** Lift a card out of the fan and turn it face up. */
  const pick = (id: string) => {
    if (busy || viewing || sel !== null || !spread.includes(id)) return;
    setHover(null);
    setSel(id);
    setMotion((m) => ({
      ...m,
      ...motionFor(spread, () => ({ d: 0, t: 0.34 * K, e: EASE_GLIDE })),
      [id]: { d: 0, t: 0.42 * K, e: EASE_BACK },
    }));
    play("pop");
  };

  const returnCard = () => {
    if (sel === null) return;
    setMotion((m) => ({ ...m, [sel]: { d: 0, t: 0.42 * K, e: EASE_BACK } }));
    setSel(null);
    play("slide");
  };

  /** Toss the lifted card onto the discard pile, in three hops. */
  const discardCard = () => {
    const id = sel;
    if (id === null || !spread.includes(id)) return;
    const source = placements[id];
    if (!source) return;

    const from = { x: source.x, y: source.y, r: source.r, s: source.s, up: true };
    const { cardH, pileX, pileY } = geo;
    const rest = spread.filter((other) => other !== id);

    setSel(null);
    setHover(null);
    setSpread(rest);
    setOverrides((o) => ({ ...o, [id]: { ...from, s: from.s * 1.05, z: 9999 } }));
    setMotion((m) => ({
      ...m,
      ...motionFor(rest, () => ({ d: 0, t: 0.36 * K, e: EASE_BACK })),
      [id]: { d: 0, t: 0.12 * K, e: EASE_GLIDE },
    }));
    play("pop");

    after(130 * K, () => {
      setOverrides((o) => ({
        ...o,
        [id]: {
          x: (from.x + pileX) / 2,
          y: pileY - cardH * 0.95,
          r: 26,
          s: 1.25,
          up: true,
          z: 9999,
        },
      }));
      setMotion((m) => ({ ...m, [id]: { d: 0, t: 0.22 * K, e: EASE_TOSS } }));
    });

    after(350 * K, () => {
      setOverrides((o) => ({
        ...o,
        [id]: { x: pileX, y: pileY, r: jitter(id, 6), s: 1, up: true, z: 9999 },
      }));
      setMotion((m) => ({ ...m, [id]: { d: 0, t: 0.24 * K, e: EASE_GLIDE } }));
      play("slide");
    });

    after(580 * K, () => {
      setOverrides(({ [id]: _dropped, ...rest }) => rest);
      setPile((p) => [...p, id]);
      setDiscardCount((n) => n + 1);
      play("thud");
    });
  };

  /* ------------------------------ readouts ------------------------------ */

  /** Only cards that are settled and visible drift; the rest would look noisy. */
  const isSwaying = (id: string) => {
    if (overrides[id]) return false;
    if (id === sel) return false;
    if (viewing && pile.includes(id)) return true;
    if (spread.includes(id)) return true;
    if (stock.length && stock[0] === id) return true;
    if (pile.length && pile[pile.length - 1] === id) return true;
    return false;
  };

  return {
    stock,
    spread,
    pile,
    sel,
    hover,
    viewing,
    busy,
    started,
    discardCount,
    placements,
    motion,
    motionOf: (id) => motion[id] ?? { ...DEFAULT_MOTION, t: 0.4 * K },
    canShuffle: !busy && sel === null && !viewing && spread.length + stock.length > 0,
    isSwaying,
    hoverTo,
    moveHover,
    pick,
    returnCard,
    discardCard,
    openPile,
    closePile,
    shuffleAndDeal,
  };
}
