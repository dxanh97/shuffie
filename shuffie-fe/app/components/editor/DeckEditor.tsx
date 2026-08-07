import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Card } from "~/components/card";
import { Chip, ChipLink, ConfirmDialog, Sym } from "~/components/ui";
import { useDeckLibrary } from "~/context/DeckLibraryContext";
import { useSound } from "~/context/SoundContext";
import { useElementSize } from "~/hooks/useElementSize";
import { useMediaQuery } from "~/hooks/useMediaQuery";
import { REF_W } from "~/lib/constants";
import { artSize } from "~/lib/decks";
import { cardCount } from "~/lib/format";
import { uid } from "~/lib/random";
import type { Deck, DeckCard, DraftCard } from "~/types";

import { AddCardTile } from "./AddCardTile";
import { CardDialog } from "./CardDialog";
import { DeckNameInput } from "./DeckNameInput";

const GRID_GAP = 18;
const TILE_W = 156;
const PHONE_COLUMNS = 2;

export function DeckEditor({ deck }: { deck: Deck }) {
  const { updateDeck, removeDeck, saving } = useDeckLibrary();
  const { play } = useSound();
  const navigate = useNavigate();

  const [editing, setEditing] = useState<DraftCard | null>(null);
  const [killing, setKilling] = useState(false);
  const artUsed = useMemo(() => artSize(deck), [deck]);

  const [gridRef, grid] = useElementSize<HTMLDivElement>({ w: 0, h: 0 });
  const wide = useMediaQuery("(min-width: 40rem)");
  const tileW =
    wide || grid.w === 0
      ? TILE_W
      : Math.floor((grid.w - GRID_GAP * (PHONE_COLUMNS - 1)) / PHONE_COLUMNS);

  const saveCard = (next: DeckCard) => {
    const exists = deck.cards.some((c) => c.id === next.id);
    const cards = exists
      ? deck.cards.map((c) => (c.id === next.id ? next : c))
      : [...deck.cards, next];
    void updateDeck({ ...deck, cards });
    setEditing(null);
  };

  const removeCard = (id: string) => {
    void updateDeck({ ...deck, cards: deck.cards.filter((c) => c.id !== id) });
    setEditing(null);
  };

  const destroyDeck = async () => {
    setKilling(false);
    play("ui");
    await navigate("/");
    await removeDeck(deck.id);
  };

  return (
    <div className="relative z-20 px-5 pt-0 pb-[104px]">
      <div className="relative mb-[18px] flex flex-wrap items-center gap-2.5">
        <ChipLink
          to="/"
          size="icon"
          variant="panel"
          aria-label="Back to decks"
          title="Decks"
        >
          <Sym name="arrow_back" size={20} fallback="&#8592;" />
        </ChipLink>

        <DeckNameInput
          name={deck.name}
          onRename={(name) => void updateDeck({ ...deck, name })}
        />

        <div className="text-cream/50 text-sm font-bold whitespace-nowrap">
          ({cardCount(deck.cards.length)}
          {saving ? " · saving…" : ""})
        </div>

        <div className="ml-auto">
          <Chip size="icon" variant="danger" onClick={() => setKilling(true)}>
            <Sym name="delete" size={20} fallback="🗑️" />
          </Chip>
        </div>
      </div>

      {deck.cards.length === 0 && (
        <p className="text-cream/55 mb-[18px] text-[13px] leading-relaxed font-bold">
          This deck is empty. A card can carry a name, an image, or both.
        </p>
      )}

      <div ref={gridRef} className="flex flex-wrap" style={{ gap: GRID_GAP }}>
        {deck.cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => setEditing(card)}
            title={card.name ? `Edit ${card.name}` : "Edit card"}
            style={{ borderRadius: 20 * (tileW / REF_W) }}
            className="focus-visible:outline-gold cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
          >
            <Card card={card} width={tileW} />
          </button>
        ))}

        <AddCardTile
          width={tileW}
          onClick={() =>
            setEditing({ id: uid("card"), name: "", image: null, fresh: true })
          }
        />
      </div>

      {/* pinned bottom centre so it stays reachable however long the deck is */}
      <div className="fixed bottom-[22px] left-1/2 z-2500 -translate-x-1/2">
        {deck.cards.length ? (
          <ChipLink
            to={`/decks/${deck.id}/play`}
            size="lg"
            variant="accent"
            onClick={() => play("ui")}
          >
            <Sym name="play_arrow" size={24} fallback="▶" />
          </ChipLink>
        ) : (
          <Chip size="lg" variant="accent" disabled>
            <Sym name="play_arrow" size={20} fallback="▶" />
          </Chip>
        )}
      </div>

      {editing && (
        <CardDialog
          card={editing}
          artUsed={artUsed}
          onSave={saveCard}
          onDelete={removeCard}
          onClose={() => setEditing(null)}
        />
      )}

      {killing && (
        <ConfirmDialog
          title={`Delete "${deck.name}"?`}
          body={`This removes the deck and all ${cardCount(deck.cards.length)}. It cannot be undone.`}
          confirmLabel="Delete deck"
          onClose={() => setKilling(false)}
          onConfirm={() => void destroyDeck()}
        />
      )}
    </div>
  );
}
