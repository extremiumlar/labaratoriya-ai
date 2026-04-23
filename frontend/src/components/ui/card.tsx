import { type ReactNode } from "react";
import { cn } from "../../lib/cn";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return <article className={cn("glass-card rounded-xl p-5", className)}>{children}</article>;
}
