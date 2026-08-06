/** A card carries a name, an image, or both. */
export interface DeckCard {
  id: string;
  name: string;
  /** Data URL for uploaded artwork, a remote URL for linked artwork, or null. */
  image: string | null;
}

/** A card open in the editor that has not been added to its deck yet. */
export interface DraftCard extends DeckCard {
  fresh?: boolean;
}

export interface Deck {
  id: string;
  name: string;
  cards: DeckCard[];
}

/** What the library lists: enough to draw a tile without loading artwork. */
export interface DeckSummary {
  id: string;
  name: string;
  count: number;
}

/** A deck as persisted, with artwork split out into its own key. */
export interface StoredDeck {
  id: string;
  name: string;
  cards: { id: string; name: string }[];
}

/** Artwork for one deck, keyed by card id. */
export type StoredArt = Record<string, string>;

/** Where a card sits on the table, and which way up. */
export interface Placement {
  x: number;
  y: number;
  /** rotation, in degrees */
  r: number;
  /** scale */
  s: number;
  /** face up */
  up: boolean;
  z: number;
  /** nudged out of the fan by the pointer */
  hot?: boolean;
  /** lifted out and being read */
  focused?: boolean;
}

/** How a card travels to its placement. */
export interface Motion {
  /** delay, in seconds */
  d: number;
  /** duration, in seconds */
  t: number;
  /** timing function */
  e: string;
}

export type PlacementMap = Record<string, Placement>;
export type MotionMap = Record<string, Motion>;

export type SfxKind = "deal" | "riffle" | "slide" | "pop" | "thud" | "ui";

/** Route `handle` shape read by the app layout. */
export interface RouteHandle {
  /** Fill the viewport and never scroll — the table owns its own space. */
  fullscreen?: boolean;
}
