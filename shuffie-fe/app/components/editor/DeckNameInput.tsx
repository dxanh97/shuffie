import { useState } from "react";

import { DECK_NAME_MAX } from "~/lib/constants";

interface DeckNameInputProps {
  name: string;
  onRename: (next: string) => void;
}

export function DeckNameInput({ name, onRename }: DeckNameInputProps) {
  const [draft, setDraft] = useState(name);
  const [committed, setCommitted] = useState(name);

  if (name !== committed) {
    setCommitted(name);
    setDraft(name);
  }

  const commit = () => {
    const next = draft.trim();
    if (!next) {
      setDraft(name);
      return;
    }
    if (next !== name) onRename(next);
  };

  return (
    <input
      value={draft}
      maxLength={DECK_NAME_MAX}
      aria-label="Deck name"
      title="Deck name"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(name);
      }}
      className="border-ink bg-panel-deep text-cream focus-visible:outline-gold w-[200px] rounded-[10px] border-3 px-2.5 py-1.5 mt-1 text-[17px] font-black tracking-[-0.01em] outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
    />
  );
}
