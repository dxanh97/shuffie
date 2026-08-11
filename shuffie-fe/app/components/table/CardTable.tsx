import { useMemo } from "react";

import { useSound } from "~/context/SoundContext";
import { useElementSize } from "~/hooks/useElementSize";
import { useTableEngine } from "~/hooks/useTableEngine";
import { useTableKeyboard } from "~/hooks/useTableKeyboard";
import { computeGeometry } from "~/lib/table-layout";
import type { Deck } from "~/types";

import { DiscardTarget } from "./DiscardTarget";
import { FocusScrim } from "./FocusScrim";
import { PileSlots } from "./PileSlots";
import { TableCard } from "./TableCard";
import { TableControls } from "./TableControls";
import { TablePrompt } from "./TablePrompt";
import { TableTopBar } from "./TableTopBar";

const OVERSIZE_LIMIT = 24;

interface CardAction {
  onActivate?: () => void;
  label?: string;
}

export function CardTable({ deck }: { deck: Deck }) {
  const { play } = useSound();
  const [stageRef, box] = useElementSize<HTMLDivElement>();

  const geo = useMemo(() => computeGeometry(box), [box]);
  const cardIds = useMemo(() => deck.cards.map((card) => card.id), [deck.cards]);

  const engine = useTableEngine(cardIds, geo, play);
  useTableKeyboard(engine);

  const { spread, pile, sel, viewing, busy } = engine;
  const spent = engine.started && !busy && !spread.length && !engine.stock.length;
  const lightweight = deck.cards.length > OVERSIZE_LIMIT;

  const actionFor = (
    id: string,
    name: string,
    placement: { focused?: boolean },
  ): CardAction => {
    const inFan = spread.includes(id);
    if (inFan && sel === null && !busy && !viewing) {
      return {
        onActivate: () => engine.pick(id),
        label: `Reveal card ${spread.indexOf(id) + 1} of ${spread.length}`,
      };
    }
    if (placement.focused) {
      return { onActivate: engine.returnCard, label: "Put this card back" };
    }
    if (viewing && pile.includes(id)) {
      return {
        onActivate: engine.closePile,
        label: `${name || "Card"} — close the discard pile`,
      };
    }
    return {};
  };

  return (
    <>
      <TableTopBar deck={deck} />

      <div className="relative min-h-[330px] flex-1">
        <div ref={stageRef} className="absolute inset-0">
          <PileSlots
            geo={geo}
            inDeck={engine.stock.length + spread.length}
            discarded={pile.length}
            discardBump={engine.discardCount}
          />

          {pile.length > 0 && !viewing && sel === null && (
            <DiscardTarget geo={geo} count={pile.length} onOpen={engine.openPile} />
          )}

          {deck.cards.map((card) => {
            const placement = engine.placements[card.id];
            if (!placement) return null;
            const inFan = spread.includes(card.id);
            const selectable = inFan && sel === null && !busy && !viewing;
            const action = actionFor(card.id, card.name, placement);

            return (
              <TableCard
                key={card.id}
                card={card}
                geo={geo}
                placement={placement}
                motion={engine.motionOf(card.id)}
                swaying={engine.isSwaying(card.id)}
                selectable={selectable}
                lightweight={lightweight}
                onActivate={action.onActivate}
                label={action.label}
                onHover={
                  inFan
                    ? (hovering) => engine.hoverTo(hovering ? card.id : null)
                    : undefined
                }
              />
            );
          })}

          {(!engine.started || spent) && (
            <TablePrompt started={engine.started} total={deck.cards.length} />
          )}
        </div>
      </div>

      <FocusScrim
        active={sel !== null || viewing || engine.dimming}
        dismissible={sel !== null || viewing}
        onDismiss={viewing ? engine.closePile : engine.returnCard}
      />

      <TableControls
        viewing={viewing}
        hasSelection={sel !== null}
        pileCount={pile.length}
        canShuffle={engine.canShuffle}
        busy={busy}
        onClosePile={engine.closePile}
        onDiscard={engine.discardCard}
        onReturn={engine.returnCard}
        onShuffle={engine.shuffleAndDeal}
      />
    </>
  );
}
