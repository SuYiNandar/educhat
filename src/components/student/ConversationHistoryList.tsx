"use client";
import Link from "next/link";
import { useId } from "react";
import IconButton from "@/components/ui/IconButton";
import Button from "@/components/ui/Button";
import ShellIcon from "@/components/dashboard/ShellIcon";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import type { HistoryRow } from "@/lib/student/data";
function ConversationRow({
  chat,
  retrying,
  onRetry,
  onDelete,
}: {
  chat: HistoryRow;
  retrying: boolean;
  onRetry: () => void;
  onDelete: () => void;
}) {
  const titleId = useId(),
    title = chat.display_title?.trim() || chat.title?.trim() || "Untitled conversation";
  return (
    <article
      data-conversation-id={chat.id}
      aria-labelledby={titleId}
      className="flex min-w-0 gap-3 rounded-card border border-border bg-panel p-4 sm:gap-4 sm:p-5"
    >
      <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary sm:flex">
        <ShellIcon name="chat" className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <h3
          id={titleId}
          className="font-medium leading-relaxed text-text [overflow-wrap:anywhere]"
        >
          <Link
            href={chat.scope === "campus" ? `/student/campus-assistant/${chat.id}` : `/student/chat/${chat.id}`}
            aria-label={`Open conversation: ${title}`}
            className="block min-h-11 rounded py-2 hover:text-primary hover:underline"
          >
            {title}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-text-light [overflow-wrap:anywhere]">
          {chat.scope === "campus" ? "Campus Assistant" : chat.subject?.name || "Subject information unavailable"}
        </p>
        {chat.previewState === "error" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-sm text-text-light">Preview unavailable</p>
            <Button
              variant="outline"
              size="sm"
              loading={retrying}
              aria-label={`Retry preview for ${title}`}
              onClick={onRetry}
            >
              Retry preview
            </Button>
          </div>
        ) : (
          <p
            className="mt-3 line-clamp-2 text-sm leading-relaxed text-text-light [overflow-wrap:anywhere]"
            dir="auto"
          >
            {chat.last_message
              ? `${chat.last_message.role === "user" ? "You" : "EduChat"}: ${chat.last_message.content}`
              : "No messages yet. Open this conversation to get started."}
          </p>
        )}
        <p className="mt-3 text-xs text-text-light">
          Updated{" "}
          <time dateTime={chat.updated_at} title={formatDate(chat.updated_at)}>
            {formatRelativeTime(chat.updated_at)}
          </time>
        </p>
      </div>
      <IconButton label={`Delete conversation: ${title}`} onClick={onDelete}>
        <svg
          aria-hidden="true"
          className="h-[18px] w-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7" />
        </svg>
      </IconButton>
    </article>
  );
}
export default function ConversationHistoryList({
  rows,
  retrying,
  onRetry,
  onDelete,
}: {
  rows: HistoryRow[];
  retrying: string[];
  onRetry: (id: string) => void;
  onDelete: (chat: HistoryRow) => void;
}) {
  return (
    <div className="space-y-3">
      {rows.map((chat) => (
        <ConversationRow
          key={chat.id}
          chat={chat}
          retrying={retrying.includes(chat.id)}
          onRetry={() => onRetry(chat.id)}
          onDelete={() => onDelete(chat)}
        />
      ))}
    </div>
  );
}
