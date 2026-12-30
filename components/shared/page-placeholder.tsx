import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface PagePlaceholderProps {
  title: string;
  route: string;
  description: string;
  accessLabel: string;
  docRef: string;
}

export function PagePlaceholder({
  title,
  route,
  description,
  accessLabel,
  docRef,
}: PagePlaceholderProps) {
  return (
    <section className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{accessLabel}</Badge>
            <code className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {route}
            </code>
          </div>
          <CardTitle className="mt-2 text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            This route is scaffolded as part of the Phase 1 project foundation.
            Implementation contract: <strong>{docRef}</strong>.
          </p>
          <Link
            href="/"
            className="inline-block font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            ← Back to home
          </Link>
        </CardContent>
      </Card>
    </section>
  );
}
