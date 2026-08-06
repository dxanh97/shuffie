import { cardCount } from "~/lib/format";

interface TablePromptProps {
  /** True once the first shuffle has happened. */
  started: boolean;
  total: number;
}

/** The opening invitation, and the message when the deck has been spent. */
export function TablePrompt({ started, total }: TablePromptProps) {
  return (
    <div className="pointer-events-none absolute top-[54%] left-1/2 z-80 -translate-x-1/2 -translate-y-1/2 text-center">
      <p className="text-[clamp(15px,2.2vw,22px)] font-black [text-shadow:0_3px_0_var(--color-ink)]">
        {started ? "Every card has been discarded." : `${cardCount(total)}, face down.`}
      </p>
      <p className="text-cream/70 mt-2 text-[13px] tracking-[0.06em]">
        {started ? "Rake them back in to keep going." : "Shuffle to fan them out."}
      </p>
    </div>
  );
}
