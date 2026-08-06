import type { ReactNode } from "react";

import { Chip } from "./Chip";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal onClose={onClose} size="sm">
      <div className="mb-2 text-xl font-black">{title}</div>
      <div className="text-cream/75 mb-[18px] text-sm leading-relaxed">{body}</div>
      <div className="flex flex-wrap justify-end gap-2.5">
        <Chip variant="steel" onClick={onClose}>
          Cancel
        </Chip>
        <Chip variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Chip>
      </div>
    </Modal>
  );
}
