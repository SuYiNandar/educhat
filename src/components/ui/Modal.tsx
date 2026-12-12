"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  role?: "dialog" | "alertdialog";
  description?: string;
  children: ReactNode;
  variant?: "dialog" | "drawer";
  id?: string;
  showCloseButton?: boolean;
  dismissible?: boolean;
}

/** Native top layer makes the background inert; explicit Tab wrapping keeps
 * keyboard focus inside the dialog instead of moving into browser chrome. */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  role = "dialog",
  children,
  variant = "dialog",
  id,
  showCloseButton = true,
  dismissible = true,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!isOpen || !dialog) return;
    const trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    const first = dialog.querySelector<HTMLElement>(
      '[data-autofocus], input:not([type="hidden"]), textarea, select',
    );
    first?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      id={id}
      role={role}
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "ui-dialog border border-border bg-panel text-text shadow-xl",
        variant === "drawer" ? "ui-drawer" : "rounded-dialog p-6",
      )}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          if (dismissible) onClose();
        }
        if (event.key !== "Tab" || event.defaultPrevented) return;
        const items = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), textarea:not(:disabled), select:not(:disabled), summary, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((item) => !item.hidden && item.getClientRects().length > 0);
        const first = items[0],
          last = items[items.length - 1];
        if (!first) {
          event.preventDefault();
          event.currentTarget.focus();
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onClick={(event) => {
        if (!dismissible || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose();
      }}
    >
      <div
        className={cn(
          "flex items-start justify-between gap-4",
          variant === "drawer" ? "sr-only" : "mb-4",
        )}
      >
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="text-sm text-text-light mt-1">
              {description}
            </p>
          )}
        </div>
        {showCloseButton && (
          <button
            type="button"
            aria-label={`Close ${title}`}
            disabled={!dismissible}
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-dark"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeWidth="2"
                d="m6 6 12 12M6 18 18 6"
              />
            </svg>
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}
