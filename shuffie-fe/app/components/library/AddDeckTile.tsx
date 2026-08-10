import { Sym } from "~/components/ui";

/**
 * The library's counterpart to AddCardTile: same dashed placeholder treatment,
 * but sized to DeckTile's footprint rather than a card's, so the grid keeps an
 * even rhythm on both a phone and a wide screen.
 */
export function AddDeckTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border-cream/20 text-cream/60 hover:border-cream/40 hover:text-cream/80 focus-visible:outline-gold flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-3 border-dashed bg-white/[0.03] px-4 pt-3.5 pb-[15px] text-[15px] font-black transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 sm:w-[236px]"
    >
      <Sym name="add" size={26} fallback="+" />
      Add deck
    </button>
  );
}
