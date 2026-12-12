"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useUser } from "@/hooks/useUser";
import { useStudentHistory } from "@/hooks/useStudentHistory";
import type { HistoryRow } from "@/lib/student/data";
import ConversationHistoryList from "@/components/student/ConversationHistoryList";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/State";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import ShellIcon from "@/components/dashboard/ShellIcon";
export default function StudentAiChatsPage() {
  const { profile } = useUser(),
    history = useStudentHistory(profile?.id);
  const [selected, setSelected] = useState<HistoryRow | null>(null),
    heading = useRef<HTMLHeadingElement>(null),
    deleted = useRef(false);
  function closeConfirmation() {
    setSelected(null);
    if (deleted.current) {
      deleted.current = false;
      requestAnimationFrame(() => heading.current?.focus());
    }
  }
  async function deleteConversation() {
    if (!selected || selected.student_id !== profile?.id)
      throw Error("DELETE_FAILED");
    const response = await fetch(`/api/chat-sessions/${selected.id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (!response.ok) throw Error("DELETE_FAILED");
    const data = await response.json();
    if (data.ok !== true) throw Error("DELETE_FAILED");
    history.remove(selected.id);
    if (history.rows.length === 1 && history.next) history.reload();
    deleted.current = true;
    window.dispatchEvent(new Event("educhat:history-changed"));
  }
  return (
    <div className="space-y-7 pb-4 [overflow-wrap:anywhere]">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium text-primary">
            Your saved workspace
          </p>
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight text-text sm:text-3xl"
          >
            AI conversations
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-light">
            Return to your subject conversations. Each preview shows its latest
            saved message.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            disabled={history.status === "loading"}
            onClick={history.reload}
          >
            Refresh history
          </Button>
          <Link
            href="/student#student-subject-search"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-input-border bg-panel px-4 text-sm font-medium text-text hover:bg-surface-dark"
          >
            <ShellIcon name="plus" className="h-4 w-4" />
            New subject chat
          </Link>
        </div>
      </header>
      {history.status === "loading" ? (
        <div
          role="status"
          aria-label="Loading conversations"
          aria-busy="true"
          className="space-y-3"
        >
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="space-y-3 rounded-card border border-border bg-panel p-5"
            >
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>
      ) : history.status === "error" ? (
        <ErrorState
          title="Conversations couldn’t load"
          description="Your saved conversations are temporarily unavailable. Please try again."
          onRetry={history.reload}
        />
      ) : history.rows.length === 0 ? (
        <EmptyState
          title="No AI conversations yet"
          description="Choose an available subject to start asking about your teacher’s course information."
          action={
            <Link
              href="/student"
              className="inline-flex min-h-11 items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-dark"
            >
              Explore subjects
            </Link>
          }
        />
      ) : (
        <>
          {history.rows.some((row) => row.previewState === "error") && (
            <p role="status" className="text-sm text-text-light">
              Some previews are unavailable. Your conversations are still saved;
              retry an affected preview below.
            </p>
          )}
          <ConversationHistoryList
            rows={history.rows}
            retrying={history.retrying}
            onRetry={(id) => {
              void history.retryPreview(id);
            }}
            onDelete={(chat) => setSelected(chat)}
          />
          {history.moreError && (
            <ErrorState
              title="More conversations couldn’t load"
              description="The conversations above are still available. Retry to load the next page."
              onRetry={() => {
                void history.loadMore();
              }}
            />
          )}
          {history.next && !history.moreError && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                loading={history.moreLoading}
                onClick={() => {
                  void history.loadMore();
                }}
              >
                {history.moreLoading
                  ? "Loading more…"
                  : "Load more conversations"}
              </Button>
            </div>
          )}
        </>
      )}
      <ConfirmDialog
        isOpen={selected !== null && selected.student_id === profile?.id}
        onClose={closeConfirmation}
        onConfirm={deleteConversation}
        title="Delete conversation?"
        description={`Delete “${selected?.title?.trim() || "Untitled conversation"}” and its messages? This cannot be undone.`}
        confirmLabel="Delete conversation"
        destructive
      />
    </div>
  );
}
