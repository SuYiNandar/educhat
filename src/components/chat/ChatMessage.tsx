import { cn } from "@/lib/utils";
/** Safe plain-text foundation. Markdown/article presentation belongs to Stage 5. */
export default function ChatMessage({
  author,
  content,
  outgoing = false,
  timestamp,
}: {
  author: string;
  content: string;
  outgoing?: boolean;
  timestamp?: string;
}) {
  return (
    <article
      aria-label={`Message from ${author}`}
      className={cn(
        "min-w-0 max-w-prose rounded-card border px-4 py-3",
        outgoing
          ? "ml-auto border-primary bg-primary text-primary-foreground"
          : "border-border bg-panel text-text",
      )}
    >
      <p className="mb-1 text-xs font-semibold">{author}</p>
      <p
        dir="auto"
        className="[overflow-wrap:anywhere] whitespace-pre-wrap text-base leading-relaxed"
      >
        {content}
      </p>
      {timestamp && <p className="mt-2 text-xs">{timestamp}</p>}
    </article>
  );
}
