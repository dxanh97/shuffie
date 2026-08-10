import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ChipVariant = "accent" | "danger" | "jade" | "steel" | "panel";
export type ChipSize = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<ChipVariant, string> = {
  accent: "bg-accent",
  danger: "bg-danger",
  jade: "bg-jade",
  steel: "bg-steel",
  panel: "bg-panel",
};

const SIZES: Record<ChipSize, string> = {
  sm: "px-2.5 py-1.5 text-[11px] leading-tight",
  md: "px-3.5 py-2.5 text-[13px] leading-tight",
  lg: "px-5 py-3 text-[15px] leading-tight",
  icon: "px-2.5 py-2 leading-none",
};

const BASE = clsx(
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[10px]",
  "border-3 border-ink font-black tracking-[0.04em] whitespace-nowrap text-cream",
  "lowercase shadow-chunky transition-[transform,box-shadow,filter]",
  "duration-100 ease-out",
  "hover:not-disabled:-translate-y-0.5 hover:not-disabled:shadow-chunky-lift",
  "hover:not-disabled:brightness-110",
  "active:not-disabled:translate-y-[3px] active:not-disabled:shadow-pressed",
  "active:not-disabled:brightness-100",
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold",
  "disabled:cursor-not-allowed disabled:bg-panel-flat",
  "disabled:text-cream/40 disabled:shadow-none",
);

/** Shared with ChipLink, so a navigating chip looks identical to a pressing one. */
export const chipClass = (
  variant: ChipVariant = "panel",
  size: ChipSize = "md",
): string => clsx(BASE, VARIANTS[variant], SIZES[size]);

interface ChipProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "type"> {
  variant?: ChipVariant;
  size?: ChipSize;
  children: ReactNode;
}

/** The one button in the app: a chunky plastic counter that presses in. */
export function Chip({ variant, size, children, ...rest }: ChipProps) {
  return (
    <button type="button" className={chipClass(variant, size)} {...rest}>
      {children}
    </button>
  );
}
