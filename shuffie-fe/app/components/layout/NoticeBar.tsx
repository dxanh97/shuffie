import { Chip } from "~/components/ui";

interface NoticeBarProps {
  message: string;
  onDismiss: () => void;
}

export function NoticeBar({ message, onDismiss }: NoticeBarProps) {
  return (
    <div
      role="status"
      className="border-ink bg-danger-dim relative z-20 mx-5 mb-2.5 flex items-center gap-2.5 rounded-[10px] border-3 px-3 py-[9px] text-sm font-bold"
    >
      <span className="flex-1">{message}</span>
      <Chip size="sm" variant="panel" onClick={onDismiss} aria-label="Dismiss">
        OK
      </Chip>
    </div>
  );
}
