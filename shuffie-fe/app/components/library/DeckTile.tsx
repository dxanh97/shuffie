import { Link } from "react-router";

import { cardCount } from "~/lib/format";
import type { DeckSummary } from "~/types";

interface DeckTileProps {
  deck: DeckSummary;
  onOpen: () => void;
}

export function DeckTile({ deck, onOpen }: DeckTileProps) {
  return (
    <Link
      to={`/decks/${deck.id}`}
      onClick={onOpen}
      title={`Open ${deck.name}`}
      className="border-ink bg-panel text-cream shadow-tile hover:shadow-tile-lift focus-visible:shadow-tile-lift focus-visible:outline-gold flex w-full flex-col gap-[5px] rounded-xl border-3 px-4 pt-3.5 pb-[15px] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 focus-visible:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 sm:w-[236px]"
    >
      <span className="text-xl leading-tight font-black break-words">{deck.name}</span>
      <span className="text-cream/55 text-xs font-bold">{cardCount(deck.count)}</span>
    </Link>
  );
}
