import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
const variants = {
  default: "bg-surface-dark text-text-light",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};
export default function Badge({
  children,
  variant = "default",
  className,
}: {
  children: ReactNode;
  variant?: keyof typeof variants;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block max-w-full align-middle rounded-md px-2 py-0.5 text-xs font-medium [overflow-wrap:anywhere] whitespace-normal",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
