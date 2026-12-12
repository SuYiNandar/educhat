"use client";
import { useMemo, useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/State";
import { filterSubjects } from "@/lib/student/data";
import type { Subject } from "@/types";
import SubjectCard from "./SubjectCard";
export default function SubjectCatalogue({
  subjects,
  pendingId,
  onAsk,
}: {
  subjects: Subject[];
  pendingId: string | null;
  onAsk: (subject: Subject) => void;
}) {
  const [query, setQuery] = useState(""),
    filtered = useMemo(
      () => filterSubjects(subjects, query),
      [subjects, query],
    );
  return (
    <section aria-labelledby="available-subjects-title" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="available-subjects-title"
            className="text-lg font-semibold text-text"
          >
            Available subjects
          </h2>
          <p className="mt-1 text-sm text-text-light">
            Explore course information shared by teachers.
          </p>
        </div>
      </div>
      <div className="max-w-xl">
        <Input
          id="student-subject-search"
          name="subjectSearch"
          type="search"
          label="Search available subjects"
          autoComplete="off"
          placeholder="Subject, description or teacher…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {query.trim() && (
        <p role="status" className="text-sm text-text-light">
          {filtered.length} {filtered.length === 1 ? "subject" : "subjects"}{" "}
          found
        </p>
      )}
      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects available yet"
          description="Subjects will appear here when teachers share them. You can still return to your saved conversations."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching subjects"
          description="Try a different subject name, description or teacher."
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              pendingId={pendingId}
              onAsk={onAsk}
            />
          ))}
        </div>
      )}
    </section>
  );
}
