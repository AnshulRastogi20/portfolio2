import type { ReactNode } from "react";

/** Used by /admin. */
export const Reveal = ({ children, className }: { children: ReactNode; className?: string; delay?: number }) => <div className={className}>{children}</div>;
