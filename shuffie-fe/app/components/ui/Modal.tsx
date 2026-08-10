import { useEffect } from "react";
import clsx from "clsx";
import type { ReactNode } from "react";

export type ModalSize = "sm" | "md" | "lg";

const SIZES: Record<ModalSize, string> = {
  sm: "max-w-[440px]",
  md: "max-w-[560px]",
  lg: "max-w-[640px]",
};

interface ModalProps {
  children: ReactNode;
  onClose: () => void;
  size?: ModalSize;
}

export function Modal({ children, onClose, size = "md" }: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-5000 flex items-center justify-center overflow-y-auto p-[18px]">
      {/* a real button, so dismissing by backdrop is reachable without a pointer */}
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[#060e10]/75 backdrop-blur-[3px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={clsx(
          "border-ink bg-panel shadow-modal relative m-auto w-full rounded-[14px] border-3 p-[18px]",
          SIZES[size],
        )}
      >
        {children}
      </div>
    </div>
  );
}
