import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import {
  deleteDeck,
  emptyDeck,
  loadDeck,
  loadIndex,
  saveDeck,
  saveIndex,
  seedDecks,
  summarize,
} from "~/lib/decks";
import { isDurable } from "~/lib/storage";
import type { Deck, DeckSummary } from "~/types";

type LibraryStatus = "loading" | "ready";
type DeckStatus = "loading" | "ready" | "missing";

interface DeckLibraryValue {
  status: LibraryStatus;
  decks: DeckSummary[];
  /** Decks read in full. A null entry means the deck is not in storage. */
  loaded: Record<string, Deck | null | undefined>;
  saving: boolean;
  notice: string;
  setNotice: (message: string) => void;
  ensureDeck: (id: string) => void;
  createDeck: (name: string) => Promise<Deck>;
  updateDeck: (deck: Deck) => Promise<void>;
  removeDeck: (id: string) => Promise<void>;
}

const DeckLibraryContext = createContext<DeckLibraryValue | null>(null);

/**
 * Holds the deck library for the whole session. Storage is client-only, so
 * this hydrates on mount rather than through a route loader; screens render a
 * loading state until it is ready.
 */
export function DeckLibraryProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<LibraryStatus>("loading");
  const [decks, setDecks] = useState<DeckSummary[]>([]);
  const [loaded, setLoaded] = useState<Record<string, Deck | null | undefined>>({});
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  /* the index is read back inside async writes, where state would be stale */
  const indexRef = useRef<DeckSummary[]>([]);
  const inFlight = useRef(new Set<string>());
  const bootstrapped = useRef(false);

  const writeIndex = useCallback(async (next: DeckSummary[]) => {
    indexRef.current = next;
    setDecks(next);
    await saveIndex(next);
  }, []);

  /* first load: read the index, seeding a starter deck when there is none */
  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    let alive = true;

    void (async () => {
      let index = await loadIndex();
      if (!index) {
        const seeds = seedDecks();
        const seedPromises = seeds.map((seed) => saveDeck(seed));
        await Promise.all(seedPromises);
        index = seeds.map(summarize);
        await saveIndex(index);
      }
      if (!alive) return;
      indexRef.current = index;
      setDecks(index);
      setStatus("ready");
      if (!isDurable()) {
        setNotice("Storage is unavailable, so decks will only last for this session.");
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const ensureDeck = useCallback((id: string) => {
    if (inFlight.current.has(id)) return;
    inFlight.current.add(id);
    void (async () => {
      const deck = await loadDeck(id);
      setLoaded((prev) => (id in prev ? prev : { ...prev, [id]: deck }));
    })();
  }, []);

  const createDeck = useCallback(
    async (name: string) => {
      const deck = emptyDeck(name);
      const ok = await saveDeck(deck);
      if (!ok) setNotice("That deck could not be saved.");
      setLoaded((prev) => ({ ...prev, [deck.id]: deck }));
      await writeIndex([...indexRef.current, summarize(deck)]);
      return deck;
    },
    [writeIndex],
  );

  const updateDeck = useCallback(
    async (deck: Deck) => {
      /* optimistic, so editing stays responsive while the write lands */
      setLoaded((prev) => ({ ...prev, [deck.id]: deck }));
      setSaving(true);
      const ok = await saveDeck(deck);
      if (!ok) {
        setNotice(
          "That change could not be saved — the deck may be over the storage limit.",
        );
      }
      await writeIndex(
        indexRef.current.map((d) => (d.id === deck.id ? summarize(deck) : d)),
      );
      setSaving(false);
    },
    [writeIndex],
  );

  const removeDeck = useCallback(
    async (id: string) => {
      await deleteDeck(id);
      inFlight.current.delete(id);
      setLoaded(({ [id]: _removed, ...rest }) => rest);
      await writeIndex(indexRef.current.filter((d) => d.id !== id));
    },
    [writeIndex],
  );

  const value = useMemo<DeckLibraryValue>(
    () => ({
      status,
      decks,
      loaded,
      saving,
      notice,
      setNotice,
      ensureDeck,
      createDeck,
      updateDeck,
      removeDeck,
    }),
    [
      status,
      decks,
      loaded,
      saving,
      notice,
      ensureDeck,
      createDeck,
      updateDeck,
      removeDeck,
    ],
  );

  return <DeckLibraryContext value={value}>{children}</DeckLibraryContext>;
}

export function useDeckLibrary(): DeckLibraryValue {
  const value = useContext(DeckLibraryContext);
  if (!value) {
    throw new Error("useDeckLibrary must be used inside a DeckLibraryProvider");
  }
  return value;
}

/** Loads one deck in full, on demand. */
export function useDeck(deckId: string): { deck: Deck | null; status: DeckStatus } {
  const { loaded, ensureDeck } = useDeckLibrary();

  useEffect(() => {
    ensureDeck(deckId);
  }, [deckId, ensureDeck]);

  const entry = loaded[deckId];
  if (entry === undefined) return { deck: null, status: "loading" };
  return entry ? { deck: entry, status: "ready" } : { deck: null, status: "missing" };
}
