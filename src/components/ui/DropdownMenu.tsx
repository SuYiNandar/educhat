"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Button from "./Button";
import { cn } from "@/lib/utils";
export interface MenuAction {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
}
export default function DropdownMenu({
  label,
  items,
  triggerContent,
  triggerClassName,
  menuHeader,
  placement = "bottom-end",
}: {
  label: string;
  items: MenuAction[];
  triggerContent?: ReactNode;
  triggerClassName?: string;
  menuHeader?: ReactNode;
  placement?: "bottom-end" | "top-start";
}) {
  const [open, setOpen] = useState(false),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null);
  const triggerId = useId(),
    menuId = useId(),
    search = useRef({ value: "", time: 0 });
  const initial = useRef<"first" | "last">("first");
  useEffect(() => {
    if (!open) return;
    const buttons = menu.current?.querySelectorAll<HTMLButtonElement>(
      "button:not(:disabled)",
    );
    if (buttons?.length)
      buttons[initial.current === "last" ? buttons.length - 1 : 0].focus();
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div ref={root} className="relative inline-flex">
      <Button
        ref={trigger}
        id={triggerId}
        variant={triggerContent ? "ghost" : "outline"}
        className={triggerClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          initial.current = "first";
          setOpen((value) => !value);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            initial.current = event.key === "ArrowUp" ? "last" : "first";
            setOpen(true);
          }
        }}
      >
        {triggerContent || <>{label}<span aria-hidden="true">⌄</span></>}
      </Button>
      {open && (
        <div
          ref={menu}
          id={menuId}
          role="menu"
          aria-labelledby={triggerId}
          className={cn("absolute z-30 min-w-56 max-w-[calc(100vw-2rem)] rounded-card border border-border bg-panel p-1 shadow-lg", placement === "top-start" ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2")}
          onKeyDown={(event) => {
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                "button:not(:disabled)",
              ),
            );
            const index = buttons.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              close();
              return;
            }
            if (event.key === "Tab") {
              setOpen(false);
              trigger.current?.focus();
              return;
            }
            let next: number | undefined;
            if (event.key === "ArrowDown") next = (index + 1) % buttons.length;
            if (event.key === "ArrowUp")
              next = (index - 1 + buttons.length) % buttons.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = buttons.length - 1;
            if (next !== undefined) {
              event.preventDefault();
              buttons[next]?.focus();
              return;
            }
            if (
              event.key.length === 1 &&
              !event.ctrlKey &&
              !event.metaKey &&
              !event.altKey
            ) {
              const now = event.timeStamp;
              search.current = {
                value:
                  (now - search.current.time > 500
                    ? ""
                    : search.current.value) + event.key.toLocaleLowerCase(),
                time: now,
              };
              const ordered = [
                ...buttons.slice(index + 1),
                ...buttons.slice(0, index + 1),
              ];
              ordered
                .find((button) =>
                  button.textContent
                    ?.trim()
                    .toLocaleLowerCase()
                    .startsWith(search.current.value),
                )
                ?.focus();
            }
          }}
        >
          {menuHeader}
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              onClick={() => {
                close();
                item.onSelect();
              }}
              className={cn(
                "block min-h-11 w-full rounded-control px-3 py-2 text-left text-sm hover:bg-surface-dark disabled:cursor-not-allowed disabled:opacity-60",
                item.destructive ? "text-danger" : "text-text",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
