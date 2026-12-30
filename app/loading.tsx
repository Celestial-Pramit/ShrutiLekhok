export default function Loading() {
  return (
    <div
      className="space-y-4 py-8"
      role="status"
      aria-live="polite"
      aria-label="Loading page content"
    >
      <div className="h-8 w-64 animate-pulse rounded-md bg-muted" />
      <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 pt-4 md:grid-cols-3">
        <div className="h-36 animate-pulse rounded-lg border border-border bg-card" />
        <div className="h-36 animate-pulse rounded-lg border border-border bg-card" />
        <div className="h-36 animate-pulse rounded-lg border border-border bg-card" />
      </div>
    </div>
  );
}
