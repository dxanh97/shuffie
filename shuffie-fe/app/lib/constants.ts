export const REF_W = 300;

/** Outer padding, border and inner padding, counting both edges. */
const CHROME = 38;
/** The art well is square, so one number is both its width and its height. */
const WELL = REF_W - CHROME;
/** Between the well and the name slab. */
const NAME_GAP = 9;

export const NAME_SLAB_H = 102;

export const CARD_RATIO = (CHROME + WELL + NAME_GAP + NAME_SLAB_H) / REF_W;

export const EASE_BACK = "var(--ease-back)";
export const EASE_GLIDE = "var(--ease-glide)";
export const EASE_TOSS = "var(--ease-toss)";

export const DECK_NAME_MAX = 60;
export const CARD_NAME_MAX = 50;
