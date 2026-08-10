import { Link } from "react-router";

import { ChipLink, Sym } from "~/components/ui";
import { cardCount } from "~/lib/format";
import type { DeckSummary } from "~/types";

interface DeckTileProps {
  deck: DeckSummary;
  onOpen: () => void;
}

export function DeckTile({ deck, onOpen }: DeckTileProps) {
  const playable = deck.count > 0;

  return (
    <div className="border-ink bg-panel text-cream shadow-tile hover:shadow-tile-lift flex w-full items-center gap-2 rounded-xl border-3 pr-3 transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 sm:w-[236px]">
      <Link
        to={playable ? `/decks/${deck.id}/play` : `/decks/${deck.id}`}
        onClick={onOpen}
        title={playable ? `Play ${deck.name}` : `${deck.name} is empty — add cards`}
        className="focus-visible:outline-gold flex min-w-0 flex-1 flex-col gap-[5px] rounded-lg px-4 pt-3.5 pb-[15px] focus-visible:outline-3 focus-visible:outline-offset-2"
      >
        <span className="text-xl leading-tight font-black break-words">
          {deck.name}
        </span>
        <span className="text-cream/55 text-xs font-bold">{cardCount(deck.count)}</span>
      </Link>

      <ChipLink
        to={`/decks/${deck.id}`}
        size="icon"
        variant="steel"
        onClick={onOpen}
        aria-label={`Edit ${deck.name}`}
        title="Edit deck"
      >
        <Sym name="edit" size={20} fallback="&#9998;" />
      </ChipLink>
    </div>
  );
}
