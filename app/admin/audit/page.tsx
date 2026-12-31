import Link from "next/link";
import { listAuditLog } from "@/app/actions/moderation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTimeBd } from "@/lib/i18n/labels";

const AUDIT_ACTION_LABELS: Record<string, string> = {
  CONTACT_READ: "Contact information viewed",
  CONFIRM: "Scribe confirmed",
  CANCEL: "Nomination cancelled",
  REPLACED: "Scribe replaced",
  EXPIRED: "Invitation expired",
  INVITED: "Invitation sent",
  ACCEPTED: "Invitation accepted",
  DECLINED: "Invitation declined",
  BLOCK: "Conversation blocked",
  UNBLOCK: "Conversation unblocked",
  REPORTED: "Report submitted",
  ARCHIVED: "Examination plan archived",
  REVIEWED: "Report reviewed",
  VERIFIED: "Scribe verified",
  REJECTED: "Verification rejected",
};

function formatAuditAction(action: string): string {
  return (
    AUDIT_ACTION_LABELS[action] ??
    action
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const page = Math.max(0, Number(query.page ?? 0) || 0);
  const actionFilter =
    typeof query.action === "string" ? query.action.trim().toUpperCase() : "";
  const entityFilter =
    typeof query.entity === "string" ? query.entity.trim().toLowerCase() : "";
  const offset = page * 50;

  const res = await listAuditLog({ pageOffset: offset });
  const rawEvents = res.ok ? res.data : [];
  const events = rawEvents.filter((event) => {
    if (actionFilter && !event.action.toUpperCase().includes(actionFilter)) {
      return false;
    }
    if (entityFilter && !event.entity.toLowerCase().includes(entityFilter)) {
      return false;
    }
    return true;
  });

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (targetPage > 0) params.set("page", String(targetPage));
    if (actionFilter) params.set("action", actionFilter);
    if (entityFilter) params.set("entity", entityFilter);
    const qs = params.toString();
    return qs ? `/admin/audit?${qs}` : "/admin/audit";
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Audit Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Immutable record of security-sensitive platform actions (Bangladesh
            time).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Overview
          </Link>
          <Link
            href="/admin/verification"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Verification
          </Link>
          <Link
            href="/admin/reports"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            Reports
          </Link>
        </div>
      </header>

      <form
        method="get"
        action="/admin/audit"
        className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4 text-sm"
      >
        <label className="space-y-1 text-xs font-medium text-foreground">
          Action contains
          <input
            name="action"
            defaultValue={actionFilter}
            placeholder="e.g. CONTACT, BLOCK"
            className="block h-9 w-48 rounded-md border border-border bg-background px-2.5 text-sm"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-foreground">
          Entity contains
          <input
            name="entity"
            defaultValue={entityFilter}
            placeholder="e.g. nomination, thread"
            className="block h-9 w-48 rounded-md border border-border bg-background px-2.5 text-sm"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
        >
          Filter
        </button>
        {(actionFilter || entityFilter) && (
          <Link
            href="/admin/audit"
            className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
          >
            Clear
          </Link>
        )}
      </form>

      {!res.ok && (
        <p
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {res.error.message}
        </p>
      )}

      {events.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            {actionFilter || entityFilter
              ? "No audit events match your current filters on this page."
              : "No audit events returned."}
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Administrator audit log events</caption>
            <thead className="border-b border-border bg-muted/60 text-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Action
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Entity
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Reference
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Occurred at
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-muted-foreground">
              {events.map((event) => (
                <tr key={event.id}>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline">
                      {formatAuditAction(event.action)}
                    </Badge>
                  </td>
                  <td className="px-4 py-2.5 font-medium capitalize text-foreground">
                    {event.entity.replaceAll("_", " ")}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">
                    {event.entity_id
                      ? `#${event.entity_id.replaceAll("-", "").slice(0, 8).toUpperCase()}`
                      : "—"}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {formatDateTimeBd(event.occurred_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Page {page + 1}</span>
        <div className="flex gap-2">
          {page > 0 && (
            <Link
              href={buildPageHref(page - 1)}
              className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-card px-3 font-medium text-foreground hover:bg-muted"
            >
              Previous
            </Link>
          )}
          {rawEvents.length >= 50 && (
            <Link
              href={buildPageHref(page + 1)}
              className="inline-flex h-8 items-center justify-center rounded-md border border-border bg-card px-3 font-medium text-foreground hover:bg-muted"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
