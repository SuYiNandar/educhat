"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import { createClient } from "@/lib/supabase/client";
import { loadSubjects } from "@/lib/student/data";
import SubjectCatalogue from "@/components/student/SubjectCatalogue";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/State";
import ShellIcon from "@/components/dashboard/ShellIcon";
import type { Subject } from "@/types";
type CatalogueState = {
  owner: string;
  status: "loading" | "ready" | "error";
  subjects: Subject[];
};
export default function StudentDashboard() {
  const { profile } = useUser(),
    router = useRouter(),
    [revision, setRevision] = useState(0);
  const [state, setState] = useState<CatalogueState | null>(null),
    [pendingId, setPendingId] = useState<string | null>(null),
    [creationError, setCreationError] = useState(false);
  const currentOwner = useRef<string | undefined>(undefined);
  const creating = useRef(false),
    owner = profile?.id;
  useEffect(() => {
    if (!owner) return;
    currentOwner.current = owner;
    let active = true;
    async function load() {
      setState({ owner: owner!, status: "loading", subjects: [] });
      try {
        const subjects = await loadSubjects(createClient());
        if (active) setState({ owner: owner!, status: "ready", subjects });
      } catch {
        if (active) setState({ owner: owner!, status: "error", subjects: [] });
      }
    }
    void load();
    return () => {
      active = false;
      currentOwner.current = undefined;
    };
  }, [owner, revision]);
  async function startChat(subject: Subject) {
    if (creating.current || !owner || state?.owner !== owner) return;
    creating.current = true;
    setPendingId(subject.id);
    setCreationError(false);
    try {
      const response = await fetch("/api/chat-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId: subject.id }),
      });
      const result = await response.json();
      if (currentOwner.current !== owner) return;
      if (
        !response.ok ||
        typeof result.id !== "string" ||
        !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(
          result.id,
        )
      )
        throw Error("CREATE_FAILED");
      router.push(`/student/chat/${result.id}`);
    } catch {
      if (currentOwner.current !== owner) return;
      creating.current = false;
      setPendingId(null);
      setCreationError(true);
    }
  }
  const status = state && state.owner === owner ? state.status : "loading";
  return (
    <div className="space-y-8 pb-4">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium text-primary">
            Your academic workspace
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Start with a subject.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-text-light sm:text-base">
            Ask questions grounded in your teacher’s course information, or pick
            up an earlier conversation.
          </p>
        </div>
        <Link
          href="/student/ai-chats"
          className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-sm font-medium text-primary hover:bg-primary-soft"
        >
          <ShellIcon name="chat" className="h-4 w-4" />
          View chat history
        </Link>
      </header>
      {creationError && (
        <div
          role="alert"
          className="rounded-card border border-danger bg-danger-soft p-4 text-sm text-danger"
        >
          We couldn’t open the chat. Your request may have reached the server.{" "}
          <Link href="/student/ai-chats" className="font-medium underline">
            Check chat history
          </Link>{" "}
          before trying again.
        </div>
      )}
      {status === "loading" ? (
        <section
          role="status"
          aria-label="Loading subjects"
          aria-busy="true"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="space-y-4 rounded-card border border-border bg-panel p-5"
            >
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
        </section>
      ) : status === "error" ? (
        <ErrorState
          title="Subjects couldn’t load"
          description="Your available subjects are temporarily unavailable. Please try again."
          onRetry={() => setRevision((value) => value + 1)}
        />
      ) : (
        <SubjectCatalogue
          key={owner}
          subjects={state!.subjects}
          pendingId={pendingId}
          onAsk={(subject) => {
            void startChat(subject);
          }}
        />
      )}
      {pendingId && (
        <p role="status" className="text-sm text-text-light">
          Opening your subject conversation…
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <p className="text-sm text-text-light">
          Continue a conversation with a teacher.
        </p>
        <Button
          variant="ghost"
          onClick={() => router.push("/student/messages")}
        >
          Teacher messages
          <ShellIcon name="chevron" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
