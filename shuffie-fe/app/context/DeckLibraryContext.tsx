import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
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

const indexKey = ["decks", "index"] as const;
const deckKey = (id: string) => ["decks", id] as const;

const STORAGE_WARNING =
  "Storage is unavailable, so decks will only last for this session.";

/* Which storage tier we landed on is decided once, on first use, and cannot
   change afterwards — hence a subscription that never fires. Reading it through
   useSyncExternalStore keeps the server render (which assumes durable, so no
   banner flashes) separate from the client's real answer. */
const neverChanges = () => () => undefined;
const assumeDurable = () => true;

/**
 * Reads the index, seeding the starter decks the first time there is none.
 * This is the seam a real backend slots into: swap the storage calls for
 * fetches and nothing above this line changes.
 */
async function fetchIndex(): Promise<DeckSummary[]> {
  const existing = await loadIndex();
  if (existing) return existing;

  const seeds = seedDecks();
  await Promise.all(seeds.map((seed) => saveDeck(seed)));
  const index = seeds.map(summarize);
  await saveIndex(index);
  return index;
}

interface DeckLibraryValue {
  status: LibraryStatus;
  decks: DeckSummary[];
  saving: boolean;
  notice: string;
  setNotice: (message: string) => void;
  createDeck: (name: string) => Promise<Deck>;
  updateDeck: (deck: Deck) => Promise<void>;
  removeDeck: (id: string) => Promise<void>;
}

const DeckLibraryContext = createContext<DeckLibraryValue | null>(null);

/**
 * The deck library for the whole session. The query cache holds the decks, so
 * there is no hand-rolled cache, request de-duplication or ref juggling to keep
 * async writes reading fresh state.
 */
export function DeckLibraryProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const index = useQuery({ queryKey: indexKey, queryFn: fetchIndex });

  const durable = useSyncExternalStore(neverChanges, isDurable, assumeDurable);
  const [error, setError] = useState("");
  const [warningDismissed, setWarningDismissed] = useState(false);

  /* the storage warning is derived rather than stored, so it needs no effect to
     put it there; dismissing any notice also retires it */
  const notice = error || (!durable && !warningDismissed ? STORAGE_WARNING : "");
  const setNotice = useCallback((message: string) => {
    setError(message);
    if (!message) setWarningDismissed(true);
  }, []);

  const readIndex = () => client.getQueryData<DeckSummary[]>(indexKey) ?? [];

  const create = useMutation({
    mutationFn: async (name: string) => {
      const deck = emptyDeck(name);
      if (!(await saveDeck(deck))) {
        /* non-fatal: the deck is usable from cache for the rest of the session */
        setNotice("That deck could not be saved.");
      }
      const next = [...readIndex(), summarize(deck)];
      await saveIndex(next);
      client.setQueryData(deckKey(deck.id), deck);
      client.setQueryData(indexKey, next);
      return deck;
    },
  });

  const update = useMutation({
    /* the cache moves first so editing stays responsive, then the write
       persists whatever the cache now holds */
    onMutate: (deck: Deck) => {
      client.setQueryData(deckKey(deck.id), deck);
      client.setQueryData<DeckSummary[]>(indexKey, (prev) =>
        (prev ?? []).map((d) => (d.id === deck.id ? summarize(deck) : d)),
      );
    },
    mutationFn: async (deck: Deck) => {
      if (!(await saveDeck(deck))) {
        throw new Error(
          "That change could not be saved — the deck may be over the storage limit.",
        );
      }
      await saveIndex(readIndex());
    },
    onError: (error: Error) => setNotice(error.message),
  });

  const remove = useMutation({
    onMutate: (id: string) => {
      client.setQueryData<DeckSummary[]>(indexKey, (prev) =>
        (prev ?? []).filter((d) => d.id !== id),
      );
      client.removeQueries({ queryKey: deckKey(id) });
    },
    mutationFn: async (id: string) => {
      await deleteDeck(id);
      await saveIndex(readIndex());
    },
    onError: (error: Error) => setNotice(error.message),
  });

  const value = useMemo<DeckLibraryValue>(
    () => ({
      status: index.isPending ? "loading" : "ready",
      decks: index.data ?? [],
      saving: update.isPending,
      notice,
      setNotice,
      createDeck: (name) => create.mutateAsync(name),
      /* callers fire these and forget; onError has already told the user, so
         the rejection is swallowed rather than left unhandled */
      updateDeck: (deck) => update.mutateAsync(deck).catch(() => undefined),
      removeDeck: (id) => remove.mutateAsync(id).catch(() => undefined),
    }),
    [index.isPending, index.data, notice, setNotice, create, update, remove],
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

/** Loads one deck in full, on demand. Concurrent callers share one read. */
export function useDeck(deckId: string): { deck: Deck | null; status: DeckStatus } {
  const query = useQuery({
    queryKey: deckKey(deckId),
    queryFn: () => loadDeck(deckId),
  });

  if (query.isPending) return { deck: null, status: "loading" };
  return query.data
    ? { deck: query.data, status: "ready" }
    : { deck: null, status: "missing" };
}
