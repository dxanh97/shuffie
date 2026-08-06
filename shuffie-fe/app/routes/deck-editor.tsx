import { DeckEditor } from "~/components/editor/DeckEditor";
import { DeckNotFound } from "~/components/layout/DeckNotFound";
import { ScreenMessage } from "~/components/layout/ScreenMessage";
import { useDeck } from "~/context/DeckLibraryContext";

import type { Route } from "./+types/deck-editor";

export function meta() {
  return [{ title: "Edit deck · Shuffie" }];
}

export default function DeckEditorRoute({ params }: Route.ComponentProps) {
  const { deck, status } = useDeck(params.deckId);

  if (status === "loading") return <ScreenMessage>Loading deck…</ScreenMessage>;
  if (!deck) return <DeckNotFound />;
  return <DeckEditor deck={deck} />;
}
