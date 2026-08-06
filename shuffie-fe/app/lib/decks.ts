import type { Deck, DeckSummary, StoredArt, StoredDeck } from "~/types";
import { uid } from "./random";
import { store } from "./storage";

const INDEX_KEY = "index";
const deckKey = (id: string) => `deck:${id}`;
const artKey = (id: string) => `art:${id}`;

/** Artwork lives in its own key so the library can list decks without it. */
export function splitDeck(deck: Deck): { record: StoredDeck; art: StoredArt } {
  const art: StoredArt = {};
  const cards = deck.cards.map((card) => {
    if (card.image) art[card.id] = card.image;
    return { id: card.id, name: card.name };
  });
  return { record: { id: deck.id, name: deck.name, cards }, art };
}

export const artSize = (deck: Deck): number =>
  JSON.stringify(splitDeck(deck).art).length;

export const summarize = (deck: Deck): DeckSummary => ({
  id: deck.id,
  name: deck.name,
  count: deck.cards.length,
});

export async function saveDeck(deck: Deck): Promise<boolean> {
  const { record, art } = splitDeck(deck);
  const wroteRecord = await store.set(deckKey(deck.id), record);
  const wroteArt = await store.set(artKey(deck.id), art);
  return wroteRecord && wroteArt;
}

export async function loadDeck(id: string): Promise<Deck | null> {
  const record = await store.get<StoredDeck>(deckKey(id));
  if (!record) return null;
  const art = (await store.get<StoredArt>(artKey(id))) ?? {};
  return {
    id: record.id,
    name: record.name,
    cards: (record.cards ?? []).map((card) => ({
      id: card.id,
      name: card.name || "",
      image: art[card.id] ?? null,
    })),
  };
}

export async function deleteDeck(id: string): Promise<void> {
  await store.remove(deckKey(id));
  await store.remove(artKey(id));
}

export const loadIndex = (): Promise<DeckSummary[] | null> =>
  store.get<DeckSummary[]>(INDEX_KEY);

export const saveIndex = (index: DeckSummary[]): Promise<boolean> =>
  store.set(INDEX_KEY, index);

export const emptyDeck = (name: string): Deck => ({
  id: uid("deck"),
  name,
  cards: [],
});

/** Dropped in on a first run so the table has something to shuffle. */
export const seedDeck = (): Deck => ({
  id: uid("deck"),
  name: "Jokers",
  cards: [
    "Grimwhistle",
    "Snorbulax the Perpetually Unbothered Fish",
    "Grimwhistle, Devourer of Unattended Sandwiches",
    "Ledgerbeast",
    "The Understudy",
    "Marrow",
  ].map((name) => ({ id: uid("card"), name, image: null })),
});
