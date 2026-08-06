import { Sym } from "~/components/ui";
import { CARD_RATIO, REF_W } from "~/lib/constants";

interface AddCardTileProps {
  width: number;
  onClick: () => void;
}

export function AddCardTile({ width, onClick }: AddCardTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width,
        height: width * CARD_RATIO,
        borderRadius: 20 * (width / REF_W),
      }}
      className="border-cream/20 text-cream/60 hover:border-cream/40 hover:text-cream/80 focus-visible:outline-gold flex cursor-pointer flex-col items-center justify-center gap-1.5 border-3 border-dashed bg-white/[0.03] text-[15px] font-black transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2"
    >
      <Sym name="add" size={30} fallback="+" />
      Add card
    </button>
  );
}
