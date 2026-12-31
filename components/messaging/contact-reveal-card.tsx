"use client";

import * as React from "react";
import { Check, Copy, ExternalLink, Lock } from "lucide-react";
import { revealConfirmedContact } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";

export interface ContactRevealCardProps {
  nominationId: string;
  compact?: boolean;
}

export function ContactRevealCard({
  nominationId,
  compact = false,
}: ContactRevealCardProps) {
  const [busy, setBusy] = React.useState(false);
  const [contact, setContact] = React.useState<{
    phone: string;
    whatsappUrl: string | null;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  async function handleReveal() {
    setBusy(true);
    setError(null);
    setCopied(false);
    const res = await revealConfirmedContact({ nominationId });
    setBusy(false);
    if (!res.ok) {
      setContact(null);
      setError(res.error.message);
      return;
    }
    setContact(res.data);
  }

  async function handleCopy() {
    if (!contact) return;
    try {
      await navigator.clipboard.writeText(contact.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy number. Please copy it manually.");
    }
  }

  return (
    <div
      className={`rounded-md border border-border bg-muted/40 ${
        compact ? "p-2.5 text-xs" : "p-3.5 text-sm"
      } space-y-2`}
    >
      {!contact ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="text-xs">
              Private WhatsApp contact (requires mutual consent)
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={handleReveal}
          >
            {busy ? "Checking..." : "Reveal contact"}
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            WhatsApp contact
          </p>
          <p className="font-mono text-sm font-semibold text-foreground">
            {contact.phone}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy number
                </>
              )}
            </Button>
            {contact.whatsappUrl ? (
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Open WhatsApp
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-xs text-muted-foreground">
                Synthetic demo number — external WhatsApp link disabled.
              </span>
            )}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
