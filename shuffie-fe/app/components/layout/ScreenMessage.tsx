import type { ReactNode } from "react";

/** The plain centred text used for loading and not-found states. */
export function ScreenMessage({ children }: { children: ReactNode }) {
  return <div className="text-cream/60 relative z-20 px-5 py-5">{children}</div>;
}
