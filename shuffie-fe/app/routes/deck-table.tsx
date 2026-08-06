import { DeckNotFound } from "~/components/layout/DeckNotFound";
import { ScreenMessage } from "~/components/layout/ScreenMessage";
import { CardTable } from "~/components/table/CardTable";
import { useDeck } from "~/context/DeckLibraryContext";
import type { RouteHandle } from "~/types";

import type { Route } from "./+types/deck-table";

/** The table owns the viewport: no page scroll, cards fill what is left. */
export const handle: RouteHandle = { fullscreen: true };

export function meta() {
  return [{ title: "Play · Shuffie" }];
}

export default function DeckTableRoute({ params }: Route.ComponentProps) {
  const { deck, status } = useDeck(params.deckId);

  if (status === "loading") return <ScreenMessage>Dealing…</ScreenMessage>;
  if (!deck) return <DeckNotFound />;
  /* a changed deck means the table starts over */
  return <CardTable key={`${deck.id}:${deck.cards.length}`} deck={deck} />;
}
