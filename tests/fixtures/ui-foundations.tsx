"use client";
// Isolated component test page. No Supabase, API calls, credentials or app routes.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import Button from "@/components/ui/Button";
import IconButton from "@/components/ui/IconButton";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import DropdownMenu from "@/components/ui/DropdownMenu";
import Tooltip from "@/components/ui/Tooltip";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import Skeleton from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/State";
import Avatar from "@/components/ui/Avatar";
import ThemeScope from "@/components/ui/ThemeScope";
import NavigationItem from "@/components/dashboard/NavigationItem";
import ChatComposer from "@/components/chat/ChatComposer";
import ChatMessage from "@/components/chat/ChatMessage";

function Review() {
  const [theme, setTheme] = useState<"light" | "dark">("light")
  return <ThemeScope theme={theme} className="min-h-screen p-4 sm:p-8"><ToastProvider><ReviewContent theme={theme} onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")} /></ToastProvider></ThemeScope>
}
function ReviewContent({theme,onToggleTheme}:{theme:"light"|"dark";onToggleTheme:()=>void}) {
  const [modal, setModal] = useState(false),
    [confirm, setConfirm] = useState(false),
    [selected, setSelected] = useState("None"),
    [confirmed, setConfirmed] = useState(0),
    [retries, setRetries] = useState(0),
    [draft, setDraft] = useState(""),
    [messages, setMessages] = useState<string[]>([]);
  const notify = useToast();
  return (
    <main className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">
              EduChat · Stage 2
            </p>
            <h1 className="mt-1 text-3xl font-semibold">Component review</h1>
            <p className="mt-2 text-sm text-text-light">
              Isolated interactive fixture. No university data or database
              writes.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={onToggleTheme}
          >
            Use {theme === "light" ? "dark" : "light"} theme
          </Button>
        </header>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <h2 className="mb-4 text-lg font-semibold">
              Actions and navigation
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setModal(true)}>Open dialog</Button>
              <Button
                variant="secondary"
                onClick={() => notify("Local review notification.")}
              >
                Show notification
              </Button>
              <Button variant="danger" onClick={() => setConfirm(true)}>
                Review confirmation
              </Button>
              <Tooltip content="Keyboard-accessible helper text.">
                <IconButton label="Help">
                  <span>?</span>
                </IconButton>
              </Tooltip>
            </div>
            <div className="mt-4">
              <DropdownMenu
                label="Review actions"
                items={[
                  {
                    id: "first",
                    label: "Choose first",
                    onSelect: () => setSelected("First"),
                  },
                  {
                    id: "second",
                    label: "Choose second",
                    onSelect: () => setSelected("Second"),
                  },
                  {
                    id: "disabled",
                    label: "Unavailable example",
                    disabled: true,
                    onSelect: () => setSelected("Unavailable"),
                  },
                ]}
              />
            </div>
            <p role="status" className="mt-3 text-sm text-text-light">
              Selected action: {selected} · Confirmations: {confirmed}
            </p>
            <div className="mt-4 space-y-1">
              <NavigationItem href="#fields" label="Fields" active />
              <NavigationItem href="#conversation" label="Conversation" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Avatar name="Aye Chan" />
              <Badge>Course context</Badge>
              <Badge variant="success">Saved</Badge>
              <Badge variant="warning">Review needed</Badge>
              <Badge variant="danger">Error example</Badge>
            </div>
          </Card>
          <Card>
            <h2 id="fields" className="mb-4 text-lg font-semibold">
              Fields and associations
            </h2>
            <div className="space-y-4">
              <Input
                label="Course title"
                description="Multilingual text remains readable."
                defaultValue="Academic support · ภาษาไทย · မြန်မာစာ"
              />
              <Input
                label="Error example"
                defaultValue="Long title"
                error="Review this example value."
              />
              <Textarea
                label="Course information"
                rows={3}
                defaultValue="A reusable reading and input foundation.\nภาษาไทย · မြန်မာစာ"
              />
            </div>
          </Card>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <EmptyState
            title="No conversations yet"
            description="A truthful empty state names the next available action."
            action={
              <Button variant="outline" onClick={() => setModal(true)}>
                Open dialog example
              </Button>
            }
          />
          <div className="space-y-3">
            <ErrorState
              description="This is an isolated error-state example."
              onRetry={() => setRetries((value) => value + 1)}
            />
            <p role="status" className="text-sm text-text-light">
              Retry activations: {retries}
            </p>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <Card>
          <h2 id="conversation" className="mb-4 text-lg font-semibold">
            Conversation foundations
          </h2>
          <div className="space-y-3">
            <ChatMessage
              author="EduChat"
              content={
                "Plain text is safe by default. <img src=x onerror=alert(1)>\nภาษาไทย · မြန်မာစာ"
              }
            />
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                author="Preview participant"
                outgoing
                content={message}
              />
            ))}
          </div>
          <div className="mt-5">
            <ChatComposer
              label="Preview message"
              value={draft}
              onChange={setDraft}
              onSubmit={(event) => {
                event.preventDefault();
                if (draft.trim()) {
                  setMessages((current) => [...current, draft.trim()]);
                  setDraft("");
                }
              }}
            />
          </div>
        </Card>
        <Modal
          isOpen={modal}
          onClose={() => setModal(false)}
          title="Review course information"
          description="Only this local fixture changes."
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setModal(false);
              notify("Example saved locally.");
            }}
            className="space-y-4"
          >
            <Input label="Example title" defaultValue="Academic support" />
            <Textarea
              label="Example information"
              defaultValue="No database connection."
            />
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Save example</Button>
            </div>
          </form>
        </Modal>
        <ConfirmDialog
          isOpen={confirm}
          onClose={() => setConfirm(false)}
          title="Confirm local example"
          description="This changes only a counter in this isolated fixture. It never deletes a record."
          confirmLabel="Confirm example"
          destructive
          onConfirm={() => setConfirmed((value) => value + 1)}
        />
      </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <Review />,
);
