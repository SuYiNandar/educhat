/** Persisted IDs reconcile HTTP responses, snapshots and realtime delivery. */
export function mergeMessages<T extends { id: string; created_at: string }>(...groups: T[][]): T[] {
  const byId = new Map<string, T>()
  for (const group of groups) for (const row of group) byId.set(row.id, row)
  return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
}
