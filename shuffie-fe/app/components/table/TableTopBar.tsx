import { ChipLink } from "~/components/ui";
import type { Deck } from "~/types";

export function TableTopBar({ deck }: { deck: Deck }) {
  return (
    <div className="relative z-20 flex flex-wrap items-center gap-2.5 px-5 pb-1.5">
      <ChipLink to="/" variant="panel">
        &#8592; Decks
      </ChipLink>
      <div className="max-w-[260px] text-[15px] font-black break-words">
        {deck.name}
      </div>
      <div className="flex-1" />
      <ChipLink to={`/decks/${deck.id}`} size="sm" variant="panel">
        Edit deck
      </ChipLink>
    </div>
  );
}
