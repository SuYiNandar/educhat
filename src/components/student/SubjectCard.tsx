"use client";
import Button from "@/components/ui/Button";
import ShellIcon from "@/components/dashboard/ShellIcon";
import type { Subject } from "@/types";
export default function SubjectCard({
  subject,
  pendingId,
  onAsk,
}: {
  subject: Subject;
  pendingId: string | null;
  onAsk: (subject: Subject) => void;
}) {
  return (
    <article
      data-subject-id={subject.id}
      className="flex min-w-0 flex-col rounded-card border border-border bg-panel p-5"
    >
      <div className="mb-4 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <ShellIcon name="subjects" className="h-[18px] w-[18px]" />
        </span>
        <h3 className="min-w-0 pt-1 text-base font-semibold leading-snug text-text [overflow-wrap:anywhere]">
          {subject.name}
        </h3>
      </div>
      <p className="min-w-0 flex-1 text-sm leading-relaxed text-text-light [overflow-wrap:anywhere]">
        {subject.description?.trim() || "No description provided."}
      </p>
      <p className="mt-5 text-xs leading-relaxed text-text-light [overflow-wrap:anywhere]">
        {subject.teacher?.full_name ? (
          <>
            Teacher ·{" "}
            <span className="font-medium text-text">
              {subject.teacher.full_name}
            </span>
          </>
        ) : (
          "Teacher information unavailable"
        )}
      </p>
      <Button
        className="mt-4 w-full"
        aria-label={`Ask AI about ${subject.name}`}
        loading={pendingId === subject.id}
        disabled={pendingId !== null}
        onClick={() => onAsk(subject)}
      >
        <ShellIcon name="chat" className="h-4 w-4" />
        {pendingId === subject.id ? "Opening chat…" : "Ask AI"}
      </Button>
    </article>
  );
}
