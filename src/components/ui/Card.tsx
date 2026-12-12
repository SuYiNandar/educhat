import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
  hover?: boolean;
} & ({ href: string; label: string } | { href?: never; label?: never });

/** A navigation link is a sibling of any card actions, never their ancestor. */
export default function Card({
  children,
  className,
  hover = false,
  href,
  label,
}: CardProps) {
  return (
    <div
      className={cn(
        "relative bg-panel min-w-0 rounded-card border border-border p-6",
        hover && "hover:border-input-border transition-colors",
        className,
      )}
    >
      {href && (
        <Link
          href={href}
          aria-label={label}
          className="absolute inset-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        />
      )}
      {children}
    </div>
  );
}
