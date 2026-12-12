"use client";

import { cn } from "@/lib/utils";
import type { ComponentPropsWithRef } from "react";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}
export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  className,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  const variants = {
    primary: "bg-primary text-primary-foreground hover:bg-primary-dark",
    secondary:
      "border border-input-border bg-secondary text-secondary-foreground hover:bg-secondary-hover",
    outline:
      "border border-input-border bg-panel text-text hover:bg-surface-dark",
    ghost: "text-text-light hover:bg-surface-dark hover:text-text",
    danger: "bg-danger text-danger-foreground hover:bg-danger-hover",
  };
  const sizes = {
    sm: "min-h-9 px-3 py-2 text-sm gap-1.5",
    md: "min-h-11 px-4 py-2.5 text-sm gap-2",
    lg: "min-h-12 px-6 py-3 text-base gap-2",
    icon: "h-11 w-11 p-0 gap-0",
  };
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"] || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-control font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {loading && (
        <svg
          aria-hidden="true"
          className="h-4 w-4 animate-spin"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-30"
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" strokeWidth="3" />
        </svg>
      )}
      {children}
    </button>
  );
}
