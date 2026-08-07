import { useState } from "react";
import { useNavigate } from "react-router";

import { useDeckLibrary } from "~/context/DeckLibraryContext";
import { useSound } from "~/context/SoundContext";
import { deckCount } from "~/lib/format";

import { AddDeckTile } from "./AddDeckTile";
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
      <div className="text-cream/60 mb-[18px] text-[13px] font-black tracking-[0.1em] uppercase">
        {deckCount(decks.length)}
      </div>

      {decks.length === 0 && (
        <p className="text-cream/65 mb-[18px] max-w-[420px] text-[15px] leading-relaxed">
          No decks yet. Make one, add some cards, then shuffle and deal them.
        </p>
      )}

      <div className="flex flex-wrap gap-4">
        {decks.map((deck) => (
          <DeckTile key={deck.id} deck={deck} onOpen={() => play("ui")} />
        ))}

        <AddDeckTile onClick={() => setNaming(true)} />
      </div>

      {naming && (
        <NewDeckDialog
          onCreate={(name) => void create(name)}
          onClose={() => setNaming(false)}
        />
      )}
    </div>
  );
}
