import { Chip } from "~/components/ui";

interface TableControlsProps {
  viewing: boolean;
  hasSelection: boolean;
  pileCount: number;
  canShuffle: boolean;
  busy: boolean;
  onClosePile: () => void;
  onDiscard: () => void;
  onReturn: () => void;
  onShuffle: (rakeInDiscards: boolean) => void;
}

const ROW =
  "flex flex-wrap items-center justify-center gap-2.5 motion-safe:animate-rise";

export function TableControls({
  viewing,
  hasSelection,
  pileCount,
  canShuffle,
  busy,
  onClosePile,
  onDiscard,
  onReturn,
  onShuffle,
}: TableControlsProps) {
  return (
    <footer className="relative z-2000 flex min-h-[62px] flex-wrap items-center justify-center gap-2.5 px-5 pt-2 pb-5">
      {viewing ? (
        <div key="viewing" className={ROW}>
          <div className="border-ink bg-panel text-cream/80 shadow-plate rounded-[10px] border-3 px-3.5 py-[9px] text-xs font-bold tracking-[0.05em]">
            <span className="text-danger text-sm">{pileCount}</span> out of play, oldest
            first
          </div>
          <Chip size="lg" variant="steel" onClick={onClosePile} title="Close (Esc)">
            Close
          </Chip>
        </div>
      ) : hasSelection ? (
        <div key="picked" className={ROW}>
          <Chip size="lg" variant="danger" onClick={onDiscard} title="Discard (D)">
            Discard
          </Chip>
          <Chip size="lg" variant="steel" onClick={onReturn} title="Put it back (Esc)">
            Put it back
          </Chip>
        </div>
      ) : (
        <>
          <Chip
            size="lg"
            variant="accent"
            disabled={!canShuffle}
            onClick={() => onShuffle(false)}
            title="Shuffle & deal (S)"
          >
            Shuffle &amp; deal
          </Chip>
          <Chip
            size="lg"
            variant="jade"
            disabled={busy || !pileCount}
            onClick={() => onShuffle(true)}
            title="Rake in discards (N)"
          >
            Rake in discards
          </Chip>
        </>
      )}
    </footer>
  );
}
