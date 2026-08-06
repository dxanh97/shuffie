import type { ReactNode } from "react";

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <div className="text-cream/55 mb-[7px] text-[10px] font-black tracking-[0.14em] uppercase">
      {children}
    </div>
  );
}
