"use client";
import Button, { type ButtonProps } from "./Button";
export default function IconButton({
  label,
  children,
  variant = "ghost",
  ...props
}: Omit<ButtonProps, "size" | "aria-label"> & { label: string }) {
  return (
    <Button {...props} size="icon" variant={variant} aria-label={label}>
      <span aria-hidden="true" className="inline-flex">
        {children}
      </span>
    </Button>
  );
}
