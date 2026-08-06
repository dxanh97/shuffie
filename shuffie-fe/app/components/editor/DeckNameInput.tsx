import { useEffect, useRef, useState } from "react";

import { DECK_NAME_MAX } from "~/lib/constants";

/** Shared by the input and its measuring mirror, so the two agree exactly. */
const TYPE_CLASS = "text-[21px] font-black tracking-[-0.01em]";

interface DeckNameInputProps {
  name: string;
  onRename: (next: string) => void;
}

/**
 * Sizes itself to its text so the card count can sit right beside it, and
 * commits on blur or Enter rather than per keystroke — one rename, one write.
 */
export function DeckNameInput({ name, onRename }: DeckNameInputProps) {
  const [draft, setDraft] = useState(name);
  const [width, setWidth] = useState(160);
  const [committed, setCommitted] = useState(name);
  const mirrorRef = useRef<HTMLSpanElement>(null);

  /* a rename from anywhere else replaces the draft, adjusted during render */
  if (name !== committed) {
    setCommitted(name);
    setDraft(name);
  }

  useEffect(() => {
    const mirror = mirrorRef.current;
    if (mirror) setWidth(Math.min(Math.max(mirror.offsetWidth + 26, 74), 420));
  }, [draft]);

  const commit = () => {
    const next = draft.trim();
    if (!next) {
      setDraft(name);
      return;
    }
    if (next !== name) onRename(next);
  };

  return (
    <>
      <span
        ref={mirrorRef}
        aria-hidden="true"
        className={`invisible absolute top-0 -left-[9999px] whitespace-pre ${TYPE_CLASS}`}
      >
        {draft || " "}
      </span>
      <input
        value={draft}
        maxLength={DECK_NAME_MAX}
        aria-label="Deck name"
        title="Deck name"
        style={{ width }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(name);
        }}
        className={`${TYPE_CLASS} text-cream hover:border-ink/50 focus:border-ink focus:bg-panel-deep rounded-[10px] border-3 border-transparent bg-transparent px-[9px] py-[5px] transition-[background-color,border-color] duration-150 outline-none hover:bg-black/20`}
      />
    </>
  );
}
