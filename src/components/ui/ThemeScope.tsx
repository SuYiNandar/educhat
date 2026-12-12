import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
/** Opt-in component scope; not a partially themed application-wide switch. */
export default function ThemeScope({
  theme,
  children,
  className,
}: {
  theme: "light" | "dark";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-theme={theme} className={cn("bg-surface text-text", className)}>
      {children}
    </div>
  );
}
