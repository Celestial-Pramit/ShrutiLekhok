import Link from "next/link";
import { listAuditLog } from "@/app/actions/moderation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function AdminAuditPage() {
  const res = await listAuditLog({ pageOffset: 0 });
  const events = res.ok ? res.data : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Audit Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Immutable record of security-sensitive platform actions.
          </p>
        </div>
        <div className="flex gap-2">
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

      {events.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            No audit events returned.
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
                  Entity ID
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
                    <Badge variant="outline">{event.action}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-foreground">
                    {event.entity}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">
                    {event.entity_id ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {new Date(event.occurred_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
