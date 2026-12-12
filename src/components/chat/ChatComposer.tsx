"use client";
import { useId, useLayoutEffect, useRef, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import { shouldSubmitOnEnter } from "@/lib/ui/composer";
export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  label = "Message",
  placeholder = "Write a message…",
  pending = false,
  pendingLabel = "Sending…",
  error,
  id,
  variant = "default",
  maxHeight = 160,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  label?: string;
  placeholder?: string;
  pending?: boolean;
  pendingLabel?: string;
  error?: string;
  id?: string;
  variant?: "default" | "ai";
  maxHeight?: number;
}) {
  const generated = useId(),
    fieldId = id || generated,
    hintId = `${fieldId}-hint`,
    errorId = `${fieldId}-error`;
  const textarea = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    if (variant !== "ai") return;
    const field = textarea.current;
    if (!field) return;
    const resize = () => {
      field.style.height = "auto";
      field.style.height = `${Math.min(field.scrollHeight, maxHeight, Math.max(48, Math.floor((window.visualViewport?.height ?? window.innerHeight) * 0.22)))}px`;
    };
    resize();
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (field.clientWidth !== width) { width = field.clientWidth; resize(); }
    });
    observer.observe(field);
    window.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
    };
  }, [value, variant, maxHeight]);
  return (
    <form
      onSubmit={onSubmit}
      aria-busy={pending || undefined}
      className="min-w-0 max-w-full shrink-0 border-t border-border bg-panel px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4"
    >
      <div className={variant === "ai" ? "mx-auto min-w-0 w-full max-w-[52rem]" : "mx-auto min-w-0 w-full max-w-4xl"}>
        <label htmlFor={fieldId} className="sr-only">
          {label}
        </label>
        {error && (
          <p id={errorId} role="alert" className="mb-3 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex min-w-0 w-full items-end gap-2 sm:gap-3">
          <textarea
            ref={textarea}
            style={{ maxHeight }}
            id={fieldId}
            name="message"
            dir="auto"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            maxLength={4000}
            rows={variant === "ai" ? 1 : 2}
            wrap="soft"
            disabled={pending}
            placeholder={placeholder}
            aria-describedby={`${hintId}${error ? ` ${errorId}` : ""}`}
            aria-invalid={error ? true : undefined}
            onKeyDown={(event) => {
              if (
                shouldSubmitOnEnter({
                  key: event.key,
                  shiftKey: event.shiftKey,
                  isComposing: event.nativeEvent.isComposing,
                  keyCode: event.nativeEvent.keyCode,
                })
              ) {
                event.preventDefault();
                if (value.trim() && !pending)
                  event.currentTarget.form?.requestSubmit();
              }
            }}
            className={`max-h-40 min-h-12 min-w-0 w-full flex-1 ${variant === "ai" ? "resize-none" : "resize-y"} rounded-control border border-input-border bg-surface px-3.5 py-3 text-base leading-relaxed text-text placeholder:text-text-light disabled:opacity-60 sm:text-sm`}
          />
          <Button
            type="submit"
            disabled={!value.trim() || pending}
            loading={pending}
            aria-label={`Send ${label.toLocaleLowerCase()}`}
          >
            {variant === "ai" ? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19V5m-6 6 6-6 6 6" /></svg> : "Send"}
          </Button>
        </div>
        <div
          id={hintId}
          className="mt-2 flex flex-wrap justify-between gap-1 text-xs text-text-light"
        >
          <span>Enter to send · Shift+Enter for a new line</span>
          <span>{value.length}/4000</span>
        </div>
        {pending && (
          <p role="status" className="mt-2 text-sm text-text-light">
            {pendingLabel}
          </p>
        )}
      </div>
    </form>
  );
}
