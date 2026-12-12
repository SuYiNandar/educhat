"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import IconButton from "./IconButton";
interface Notice {
  id: number;
  message: string;
}
const Context = createContext<((message: string) => void) | null>(null);
function ToastNotice({
  notice,
  onDismiss,
}: {
  notice: Notice;
  onDismiss: () => void;
}) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [paused, onDismiss]);
  return (
    <li
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setPaused(false);
      }}
      className="flex items-center gap-3 rounded-card border border-input-border bg-panel p-3 text-sm text-text shadow-lg"
    >
      <span className="flex-1">{notice.message}</span>
      <IconButton label="Dismiss notification" onClick={onDismiss}>
        <span>×</span>
      </IconButton>
    </li>
  );
}
export function ToastProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]),
    nextId = useRef(0);
  const notify = useCallback((message: string) => {
    const id = ++nextId.current;
    setNotices((current) => [...current, { id, message }].slice(-3));
  }, []);
  return (
    <Context.Provider value={notify}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 right-4 z-[60] w-[min(24rem,calc(100vw-2rem))]"
      >
        <ol aria-label="Notifications" className="space-y-2">
          {notices.map((notice) => (
            <ToastNotice
              key={notice.id}
              notice={notice}
              onDismiss={() =>
                setNotices((current) =>
                  current.filter((item) => item.id !== notice.id),
                )
              }
            />
          ))}
        </ol>
      </div>
    </Context.Provider>
  );
}
export function useToast() {
  const notify = useContext(Context);
  if (!notify) throw Error("useToast requires ToastProvider");
  return notify;
}
