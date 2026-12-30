"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Unhandled route error:", error.digest ?? error.message);
  }, [error]);

  return (
    <Card className="mx-auto max-w-xl border-destructive/40">
      <CardContent className="space-y-4 p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-destructive">
          Something went wrong
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Unable to load this view
        </h1>
        <p className="text-sm text-muted-foreground">
          Please try again. If the issue persists, return to the home page or
          check the project documentation.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button onClick={reset}>Try Again</Button>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Go Home
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
