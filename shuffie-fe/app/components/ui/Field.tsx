interface FieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  "aria-label"?: string;
  /** Called when Enter is pressed, for dialogs that submit on Enter. */
  onEnter?: () => void;
}

export function Field({
  value,
  onChange,
  placeholder,
  maxLength,
  autoFocus,
  onEnter,
  "aria-label": ariaLabel,
}: FieldProps) {
  return (
    <input
      value={value}
      placeholder={placeholder}
      maxLength={maxLength}
      autoFocus={autoFocus}
      aria-label={ariaLabel}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onEnter?.();
      }}
      className="border-ink bg-panel-deep text-cream focus-visible:outline-gold w-full rounded-[10px] border-3 px-3 py-[11px] text-base font-bold outline-none focus-visible:outline-3 focus-visible:outline-offset-2"
    />
  );
}
