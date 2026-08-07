import { Link } from "react-router";

import { Chip, Sym } from "~/components/ui";
import { useSound } from "~/context/SoundContext";

export function AppHeader() {
  const { enabled, toggle } = useSound();

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-2">
      <Link
        to="/"
        className="focus-visible:outline-gold flex items-center gap-[11px] rounded-[10px] focus-visible:outline-3 focus-visible:outline-offset-4"
      >
        <Sym
          name="playing_cards"
          size="clamp(28px,4vw,42px)"
          fallback="&#9827;"
          className="text-cream drop-shadow-[0_3px_0_var(--color-ink)]"
        />
        <h1 className="text-cream text-[clamp(22px,3.4vw,36px)] font-black tracking-[-0.01em] [text-shadow:0_3px_0_var(--color-ink)]">
          Shuffie
        </h1>
      </Link>

      <Chip
        size="icon"
        variant="panel"
        onClick={toggle}
        aria-label={enabled ? "Mute sound" : "Unmute sound"}
        title={enabled ? "Mute sound" : "Unmute sound"}
      >
        {enabled ? (
          <Sym name="volume_up" size={20} fallback="🔊" />
        ) : (
          <Sym name="volume_off" size={20} fallback="🔇" />
        )}
      </Chip>
    </header>
  );
}
