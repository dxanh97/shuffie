import { useState } from "react";

import { Chip, Field, FieldLabel, Modal } from "~/components/ui";
import { DECK_NAME_MAX } from "~/lib/constants";

interface NewDeckDialogProps {
  onCreate: (name: string) => void;
  onClose: () => void;
}

export function NewDeckDialog({ onCreate, onClose }: NewDeckDialogProps) {
  const [name, setName] = useState("");
  const trimmed = name.trim();

  const commit = () => {
    if (trimmed) onCreate(trimmed);
  };

  return (
    <Modal onClose={onClose} size="sm">
      <div className="mb-3.5 text-xl font-black">New deck</div>
      <FieldLabel>Deck name</FieldLabel>
      <Field
        autoFocus
        value={name}
        maxLength={DECK_NAME_MAX}
        placeholder="e.g. Jokers"
        aria-label="Deck name"
        onChange={setName}
        onEnter={commit}
      />
      <div className="mt-[18px] flex flex-wrap justify-end gap-2.5">
        <Chip variant="steel" onClick={onClose}>
          Cancel
        </Chip>
        <Chip variant="accent" onClick={commit} disabled={!trimmed}>
          Create
        </Chip>
      </div>
    </Modal>
  );
}
