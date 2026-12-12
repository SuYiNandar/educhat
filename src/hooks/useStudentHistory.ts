"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  loadHistory,
  loadPreview,
  type HistoryCursor,
  type HistoryRow,
} from "@/lib/student/data";
interface State {
  owner: string;
  status: "loading" | "ready" | "error";
  rows: HistoryRow[];
  next: HistoryCursor | null;
  moreLoading: boolean;
  moreError: boolean;
}
export function useStudentHistory(owner: string | undefined) {
  const [state, setState] = useState<State | null>(null),
    [revision, setRevision] = useState(0),
    [retrying, setRetrying] = useState<string[]>([]);
  const lifetime = useRef<{ active: boolean; owner: string } | null>(null),
    moreBusy = useRef(false),
    previewBusy = useRef(new Set<string>());
  useEffect(() => {
    if (!owner) return;
    const scope = { active: true, owner };
    lifetime.current = scope;
    moreBusy.current = false;
    previewBusy.current.clear();
    async function load() {
      setState({
        owner: owner!,
        status: "loading",
        rows: [],
        next: null,
        moreLoading: false,
        moreError: false,
      });
      try {
        const page = await loadHistory(createClient(), owner!);
        if (scope.active)
          setState({
            owner: owner!,
            status: "ready",
            rows: page.rows,
            next: page.next,
            moreLoading: false,
            moreError: false,
          });
      } catch {
        if (scope.active)
          setState({
            owner: owner!,
            status: "error",
            rows: [],
            next: null,
            moreLoading: false,
            moreError: false,
          });
      }
    }
    void load();
    return () => {
      scope.active = false;
    };
  }, [owner, revision]);
  useEffect(() => {
    if (!owner) return;
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener("educhat:history-changed", refresh);
    return () => window.removeEventListener("educhat:history-changed", refresh);
  }, [owner]);
  const current = state && state.owner === owner ? state : null;
  async function loadMore() {
    const scope = lifetime.current,
      cursor = current?.next;
    if (!scope?.active || scope.owner !== owner || !cursor || moreBusy.current)
      return;
    moreBusy.current = true;
    setState((value) =>
      value && value.owner === owner
        ? { ...value, moreLoading: true, moreError: false }
        : value,
    );
    try {
      const page = await loadHistory(createClient(), owner!, cursor);
      if (scope.active)
        setState((value) =>
          value && value.owner === owner
            ? {
                ...value,
                rows: [
                  ...value.rows,
                  ...page.rows.filter(
                    (row) =>
                      !value.rows.some((existing) => existing.id === row.id),
                  ),
                ],
                next: page.next,
                moreLoading: false,
              }
            : value,
        );
    } catch {
      if (scope.active)
        setState((value) =>
          value && value.owner === owner
            ? { ...value, moreLoading: false, moreError: true }
            : value,
        );
    } finally {
      if (scope.active) moreBusy.current = false;
    }
  }
  async function retryPreview(id: string) {
    const scope = lifetime.current;
    if (
      !scope?.active ||
      scope.owner !== owner ||
      previewBusy.current.has(id) ||
      !current?.rows.some((row) => row.id === id)
    )
      return;
    previewBusy.current.add(id);
    setRetrying([...previewBusy.current]);
    try {
      const preview = await loadPreview(createClient(), id);
      if (scope.active)
        setState((value) =>
          value && value.owner === owner
            ? {
                ...value,
                rows: value.rows.map((row) =>
                  row.id === id ? { ...row, ...preview } : row,
                ),
              }
            : value,
        );
    } finally {
      if (scope.active) {
        previewBusy.current.delete(id);
        setRetrying([...previewBusy.current]);
      }
    }
  }
  function remove(id: string) {
    setState((value) =>
      value && value.owner === owner
        ? { ...value, rows: value.rows.filter((row) => row.id !== id) }
        : value,
    );
  }
  return {
    status: current?.status ?? "loading",
    rows: current?.rows ?? [],
    next: current?.next,
    moreLoading: current?.moreLoading ?? false,
    moreError: current?.moreError ?? false,
    retrying,
    reload: () => setRevision((value) => value + 1),
    loadMore,
    retryPreview,
    remove,
  };
}
