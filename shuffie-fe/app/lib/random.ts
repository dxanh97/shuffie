export const uid = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** Stable 0..1 noise from a string, so a card always leans the same way. */
export const hash01 = (seed: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
};

export const jitter = (seed: string, amp: number): number =>
  (hash01(seed) - 0.5) * 2 * amp;

export const fisherYates = <T>(arr: readonly T[]): T[] => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export interface RiffleResult<T> {
  out: T[];
  /** Where the pack was cut — the animation splits the stack there. */
  mid: number;
}

/** Cut near the middle, then drop 1-3 cards from alternating halves. */
export const riffle = <T>(arr: readonly T[]): RiffleResult<T> => {
  if (arr.length < 4) {
    return { out: fisherYates(arr), mid: Math.ceil(arr.length / 2) };
  }
  const mid = Math.max(
    2,
    Math.min(
      arr.length - 2,
      Math.round(arr.length / 2) + Math.floor(Math.random() * 5) - 2,
    ),
  );
  const left = arr.slice(0, mid);
  const right = arr.slice(mid);
  const out: T[] = [];
  while (left.length || right.length) {
    let n = 1 + Math.floor(Math.random() * 3);
    while (n-- > 0 && left.length) out.push(left.shift()!);
    n = 1 + Math.floor(Math.random() * 3);
    while (n-- > 0 && right.length) out.push(right.shift()!);
  }
  return { out, mid };
};
