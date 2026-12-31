"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, History } from "lucide-react";
import { getDecisionHistory } from "@/app/actions/submissions";
import { formatAuthorityStatus, formatDateTimeBd } from "@/lib/i18n/labels";
import type { CoordinationResult } from "@/lib/supabase/coordination-contracts";

export function DecisionHistory({ nominationId }: { nominationId: string }) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [items, setItems] = React.useState<
    CoordinationResult<"get_decision_history"> | null
  >(null);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && items === null && !loading) {
      setLoading(true);
      setError(null);
      const res = await getDecisionHistory(nominationId);
      setLoading(false);
      if (!res.ok) {
        setError(res.error.message);
        return;
      }
      setItems(res.data);
    }
  }

  return (
    <div className="border-t border-border pt-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <History className="h-3.5 w-3.5" aria-hidden="true" />
        Authority decision history
        {open ? (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="mt-2 space-y-2 rounded-md border border-border bg-muted/30 p-3 text-xs">
          {loading && (
            <p className="text-muted-foreground">Loading decision history...</p>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          {items && items.length === 0 && (
            <p className="text-muted-foreground">
              No authority decision changes recorded yet.
            </p>
          )}
          {items && items.length > 0 && (
            <ol className="space-y-2">
              {items.map((entry, idx) => (
                <li
                  key={`${entry.reported_at}-${idx}`}
                  className="border-l-2 border-primary/40 pl-3"
                >
                  <p className="font-medium text-foreground">
                    {formatAuthorityStatus(entry.old_status)} →{" "}
                    {formatAuthorityStatus(entry.new_status)}
                  </p>
                  <p className="text-muted-foreground">
                    {formatDateTimeBd(entry.reported_at)} · Student-reported
                  </p>
                  {entry.note && (
                    <p className="mt-0.5 text-foreground/85">{entry.note}</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
