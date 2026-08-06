import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { useSfx } from "~/hooks/useSfx";
import type { SfxKind } from "~/types";

interface SoundValue {
  enabled: boolean;
  toggle: () => void;
  play: (kind: SfxKind) => void;
}

const SoundContext = createContext<SoundValue | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const play = useSfx(enabled);

  const value = useMemo<SoundValue>(
    () => ({ enabled, toggle: () => setEnabled((on) => !on), play }),
    [enabled, play],
  );

  return <SoundContext value={value}>{children}</SoundContext>;
}

export function useSound(): SoundValue {
  const value = useContext(SoundContext);
  if (!value) throw new Error("useSound must be used inside a SoundProvider");
  return value;
}
