interface CountBadgeProps {
  count: number;
  tone: "accent" | "danger";
  /** Changing this replays the squash animation. */
  bump?: number;
  label: string;
}

const TONES = {
  accent: "text-accent",
  danger: "text-danger",
} as const;

export function CountBadge({ count, tone, bump = 0, label }: CountBadgeProps) {
  return (
    <div
      key={bump}
      title={label}
      aria-label={`${label}: ${count}`}
      className={`border-ink bg-panel shadow-plate min-w-[34px] rounded-[9px] border-3 px-2.5 pt-px pb-[3px] text-center text-lg leading-tight font-black ${
        TONES[tone]
      } ${bump ? "motion-safe:animate-bump" : ""}`}
    >
      {count}
    </div>
  );
}
