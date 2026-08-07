import { useRef, useState } from "react";

import { Card } from "~/components/card";
import { Chip, Field, FieldLabel, Modal } from "~/components/ui";
import { CARD_NAME_MAX } from "~/lib/constants";
import { ART_BUDGET, ART_MAX_H, ART_MAX_W, shrinkImage } from "~/lib/image";
import type { DeckCard, DraftCard } from "~/types";

interface CardDialogProps {
  card: DraftCard;
  /** Characters of artwork already stored for this deck. */
  artUsed: number;
  onSave: (card: DeckCard) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function CardDialog({
  card,
  artUsed,
  onSave,
  onDelete,
  onClose,
}: CardDialogProps) {
  const [name, setName] = useState(card.name);
  const [image, setImage] = useState(card.image);
  const [url, setUrl] = useState("");
  const [urlMode, setUrlMode] = useState(false);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isNew = Boolean(card.fresh) && !card.name && !card.image;
  const save = () => onSave({ id: card.id, name: name.trim(), image });

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setWorking(true);
    try {
      const data = await shrinkImage(file);
      const room = ART_BUDGET - (artUsed - (card.image?.length ?? 0));
      if (data.length > room) {
        setError(
          "This deck is out of artwork space. Remove an image from another card first.",
        );
      } else {
        setImage(data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "That image could not be loaded.");
    } finally {
      setWorking(false);
    }
  };

  const useUrl = () => {
    const trimmed = url.trim();
    if (trimmed) setImage(trimmed);
  };

  return (
    <Modal onClose={onClose} size="lg">
      <div className="mb-4 text-xl font-black">{isNew ? "New card" : "Edit card"}</div>

      <div className="flex flex-wrap gap-5">
        <div className="mx-auto flex-none">
          <Card card={{ name, image }} width={196} />
        </div>

        <div className="min-w-[240px] flex-[1_1_260px]">
          <FieldLabel>Name</FieldLabel>
          <Field
            autoFocus
            value={name}
            maxLength={CARD_NAME_MAX}
            placeholder="Card name (optional)"
            aria-label="Card name"
            onChange={setName}
            onEnter={save}
          />
          <div className="text-cream/45 mt-1.5 text-[11px] font-bold">
            {name.length}/{CARD_NAME_MAX}
          </div>

          <div className="h-4" />
          <FieldLabel>Artwork</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Chip
              variant="steel"
              disabled={working}
              onClick={() => fileRef.current?.click()}
            >
              {working ? "Working…" : image ? "Replace" : "Upload"}
            </Chip>
            <Chip variant="panel" onClick={() => setUrlMode((on) => !on)}>
              URL
            </Chip>
            {image && (
              <Chip variant="panel" onClick={() => setImage(null)}>
                Remove
              </Chip>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {urlMode && (
            <div className="mt-2.5 flex items-center gap-2">
              <Field
                value={url}
                placeholder="https://…"
                aria-label="Artwork URL"
                onChange={setUrl}
                onEnter={useUrl}
              />
              <Chip variant="accent" onClick={useUrl} disabled={!url.trim()}>
                Use
              </Chip>
            </div>
          )}

          <p className="text-cream/45 mt-2.5 text-[11.5px] leading-relaxed font-bold">
            Uploads are resized to {ART_MAX_W}&times;{ART_MAX_H} and stored with the
            deck. Linked URLs are not stored, so they need to stay online.
          </p>

          {error && (
            <p className="text-danger mt-2.5 text-[13px] leading-snug font-bold">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {!isNew && (
          <Chip variant="danger" onClick={() => onDelete(card.id)}>
            <span className="sm:hidden">Delete</span>
            <span className="hidden sm:inline">Delete card</span>
          </Chip>
        )}
        <div className="ml-auto flex gap-2.5">
          <Chip variant="steel" onClick={onClose}>
            Cancel
          </Chip>
          <Chip variant="accent" onClick={save}>
            <span className="sm:hidden">Save</span>
            <span className="hidden sm:inline">Save card</span>
          </Chip>
        </div>
      </div>
    </Modal>
  );
}
