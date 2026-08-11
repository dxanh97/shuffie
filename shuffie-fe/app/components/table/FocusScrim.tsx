import clsx from "clsx";

interface FocusScrimProps {
  active: boolean;
  dismissible?: boolean;
  onDismiss: () => void;
}

/** Dims the whole app behind a revealed card or the opened discard pile. */
export function FocusScrim({
  active,
  dismissible = active,
  onDismiss,
}: FocusScrimProps) {
  return (
    <button
      type="button"
      aria-label="Dismiss"
      aria-hidden={!dismissible}
      tabIndex={dismissible ? 0 : -1}
      onClick={onDismiss}
      className={clsx(
        "fixed inset-0 z-1000 cursor-default bg-[radial-gradient(60%_60%_at_50%_45%,rgb(8_16_18/0.55),rgb(8_16_18/0.82))] backdrop-blur-[2.5px] transition-opacity duration-300",
        active ? "opacity-100" : "opacity-0",
        !dismissible && "pointer-events-none",
      )}
    />
  );
}
