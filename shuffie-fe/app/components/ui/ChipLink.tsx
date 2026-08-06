import { Link } from "react-router";
import type { ComponentProps, ReactNode } from "react";

import { chipClass, type ChipSize, type ChipVariant } from "./Chip";

interface ChipLinkProps extends Omit<ComponentProps<typeof Link>, "className"> {
  variant?: ChipVariant;
  size?: ChipSize;
  children: ReactNode;
}

/** A chip that navigates instead of pressing. */
export function ChipLink({ variant, size, children, ...rest }: ChipLinkProps) {
  return (
    <Link className={chipClass(variant, size)} {...rest}>
      {children}
    </Link>
  );
}
