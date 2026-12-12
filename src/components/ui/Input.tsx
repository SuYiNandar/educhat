"use client";
import { useId, type ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";
export interface InputProps extends ComponentPropsWithRef<"input"> {
  label?: string;
  description?: string;
  error?: string;
}
export default function Input({
  label,
  description,
  error,
  className,
  id,
  ...props
}: InputProps) {
  const generated = useId(),
    fieldId = id || generated;
  const described =
    [
      props["aria-describedby"],
      description ? `${fieldId}-description` : "",
      error ? `${fieldId}-error` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-sm font-medium text-text"
        >
          {label}
        </label>
      )}
      <input
        {...props}
        id={fieldId}
        name={props.name || fieldId}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={described}
        className={cn(
          "min-h-11 min-w-0 w-full rounded-control border border-input-border bg-panel px-3.5 py-2.5 text-base text-text placeholder:text-text-light disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm",
          className,
        )}
      />
      {description && (
        <p id={`${fieldId}-description`} className="text-sm text-text-light">
          {description}
        </p>
      )}
      {error && (
        <p id={`${fieldId}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
