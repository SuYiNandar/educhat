"use client";
import { cloneElement, useId, useState, useRef, type ReactElement } from "react";
export default function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: string;
  side?: "top" | "right";
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState({left:0,top:0});
  const locate = () => { const r=anchor.current?.getBoundingClientRect();if(r)setPosition({left:r.right+8,top:r.top+r.height/2}) };
  const id = useId(),
    [hovered, setHovered] = useState(false),
    [focused, setFocused] = useState(false),
    [dismissed, setDismissed] = useState(false);
  const open = (hovered || focused) && !dismissed;
  return (
    <span
      ref={anchor}
      className="relative inline-flex max-w-full"
      onMouseEnter={() => {
        locate();
        setHovered(true);
        setDismissed(false);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => {
        locate();
        setFocused(true);
        setDismissed(false);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          setDismissed(true);
        }
      }}
    >
      {cloneElement(children, {
        "aria-describedby":
          [children.props["aria-describedby"], open ? id : ""]
            .filter(Boolean)
            .join(" ") || undefined,
      })}
      {open && (
        <span
          id={id}
          role="tooltip"
          style={side === "right" ? {position:"fixed",left:position.left,top:position.top,transform:"translateY(-50%)"} : undefined}
          className={`${side === "top" ? "absolute bottom-full left-1/2 mb-2 -translate-x-1/2" : ""} z-30 w-max max-w-56 rounded-control bg-text px-3 py-2 text-xs text-panel shadow-sm`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
