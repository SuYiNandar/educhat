"use client";
import Button from "./Button";
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-card border border-border bg-panel px-6 py-10 text-center">
      <h2 className="text-base font-semibold text-text">{title}</h2>
      <p className="mx-auto mt-2 max-w-prose text-sm text-text-light">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </section>
  );
}
export function ErrorState({
  title = "Something could not load",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <section
      role="alert"
      className="rounded-card border border-danger bg-danger-soft p-5"
    >
      <h2 className="font-semibold text-danger">{title}</h2>
      <p className="mt-1 text-sm text-danger">{description}</p>
      {onRetry && (
        <Button className="mt-4" variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </section>
  );
}
