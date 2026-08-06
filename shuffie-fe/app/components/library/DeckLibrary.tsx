import { useState } from "react";
import { useNavigate } from "react-router";

import { Chip, Sym } from "~/components/ui";
import { useDeckLibrary } from "~/context/DeckLibraryContext";
import { useSound } from "~/context/SoundContext";
import { deckCount } from "~/lib/format";

import { DeckTile } from "./DeckTile";
import { NewDeckDialog } from "./NewDeckDialog";

export function DeckLibrary() {
  const { decks, createDeck } = useDeckLibrary();
  const { play } = useSound();
  const navigate = useNavigate();
  const [naming, setNaming] = useState(false);

  const create = async (name: string) => {
    setNaming(false);
    play("ui");
    const deck = await createDeck(name);
    await navigate(`/decks/${deck.id}`);
  };

  return (
    <div className="relative z-20 px-5 pt-2.5 pb-10">
      <div className="mb-[18px] flex flex-wrap items-center gap-3">
        <div className="text-cream/60 text-[13px] font-black tracking-[0.1em] uppercase">
          {deckCount(decks.length)}
        </div>
        <div className="ml-auto">
          <Chip variant="jade" onClick={() => setNaming(true)}>
            <Sym name="add" size={18} fallback="+" />
            New deck
          </Chip>
        </div>
      </div>

      {decks.length === 0 ? (
        <p className="text-cream/65 max-w-[420px] text-[15px] leading-relaxed">
          No decks yet. Make one, add some cards, then shuffle and deal them.
        </p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {decks.map((deck) => (
            <DeckTile key={deck.id} deck={deck} onOpen={() => play("ui")} />
          ))}
        </div>
      )}

      {naming && (
        <NewDeckDialog
          onCreate={(name) => void create(name)}
          onClose={() => setNaming(false)}
        />
      )}
    </div>
  );
}
