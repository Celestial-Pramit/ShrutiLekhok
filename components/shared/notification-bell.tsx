"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import {
  getMyUnreadCounts,
  listMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/app/actions/notifications";
import {
  formatUnreadBadge,
  type NotificationItem,
} from "@/lib/supabase/notifications-rpc";

const POLL_INTERVAL_MS = 30_000;

export function NotificationBell() {
  const [open, setOpen] = React.useState(false);
  const [unread, setUnread] = React.useState(0);
  const [items, setItems] = React.useState<NotificationItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const refreshCounts = React.useCallback(async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    const res = await getMyUnreadCounts();
    if (res.ok) setUnread(res.data.notifications);
  }, []);

  const loadList = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await listMyNotifications({ pageLimit: 20, pageOffset: 0 });
    setLoading(false);
    if (!res.ok) {
      setError(res.error.message);
      return;
    }
    setItems(res.data);
    setUnread(res.data.filter((n) => !n.read_at).length);
  }, []);

  React.useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active || document.hidden) return;
      const res = await getMyUnreadCounts();
      if (active && res.ok) setUnread(res.data.notifications);
    };
    void run();
    const timer = window.setInterval(() => {
      void run();
    }, POLL_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) void loadList();
  }

  async function handleReadOne(id: string) {
    const res = await markNotificationRead(id);
    if (!res.ok) return;
    setItems((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n,
      ),
    );
    setUnread((prev) => Math.max(0, prev - 1));
  }

  async function handleReadAll() {
    const res = await markAllNotificationsRead();
    if (!res.ok) return;
    const now = new Date().toISOString();
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? now })));
    setUnread(0);
    void refreshCounts();
  }

  const badge = formatUnreadBadge(unread);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={
          unread > 0 ? `Notifications (${unread} unread)` : "Notifications"
        }
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-foreground transition-colors hover:bg-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1875ee]"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {badge && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#1875ee] px-1 text-[10px] font-bold leading-[18px] text-white"
          >
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border bg-white shadow-[0_18px_40px_-16px_rgba(16,24,40,0.22)]"
        >
          <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
            <span className="text-sm font-semibold text-foreground">
              Notifications
            </span>
            {unread > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1875ee] hover:underline"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <p className="p-4 text-center text-xs text-muted-foreground">
                Loading notifications…
              </p>
            ) : error ? (
              <div className="space-y-2 p-4 text-center text-xs">
                <p className="text-destructive">{error}</p>
                <button
                  type="button"
                  onClick={() => void loadList()}
                  className="font-medium text-[#1875ee] hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                You&apos;re all caught up — no notifications yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => {
                  const isUnread = !item.read_at;
                  const inner = (
                    <div
                      className={`px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-[#f6f6f8] ${
                        isUnread ? "bg-[#f0f6fe]" : "bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-foreground">
                          {isUnread && (
                            <span
                              aria-label="Unread"
                              className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#1875ee] align-middle"
                            />
                          )}
                          {item.title || item.kind}
                        </p>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {new Date(item.created_at).toLocaleDateString("en-GB", {
                            timeZone: "Asia/Dhaka",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      {item.body && (
                        <p className="mt-0.5 text-muted-foreground">{item.body}</p>
                      )}
                    </div>
                  );

                  return (
                    <li key={item.id}>
                      {item.href ? (
                        <Link
                          href={item.href}
                          role="menuitem"
                          onClick={() => {
                            if (isUnread) void handleReadOne(item.id);
                            setOpen(false);
                          }}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          role="menuitem"
                          className="w-full"
                          onClick={() => {
                            if (isUnread) void handleReadOne(item.id);
                          }}
                        >
                          {inner}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
