"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { streamingServices } from "@/lib/api/client";
import { useSession } from "@/lib/state/SessionContext";
import { deadline } from "@/lib/account-centre";
import type { Notification } from "@/types/streaming";
import { AccountHeading, ResourceView, useAccountResource } from "./AccountUI";
import "./care.css";

const pageSize = 12;
const recommendationService = streamingServices.recommendations;
const notificationRoutes = new Set([
  "/account", "/account/billing", "/account/membership", "/account/notifications", "/account/privacy",
  "/browse", "/browse/discover", "/browse/my-cinema", "/browse/my-list", "/browse/spotlight",
  "/coins", "/help", "/premium", "/rewards/ads",
]);

function notificationHref(href?: string) {
  if (!href || !href.startsWith("/") || href.startsWith("//") || /[\\\u0000-\u001f]/.test(href)) return;
  const url = new URL(href, "https://flurzi.invalid");
  if (url.origin !== "https://flurzi.invalid") return;
  if (notificationRoutes.has(url.pathname) || /^\/browse\/title\/[\w-]+$/.test(url.pathname)) return url.pathname;
}

export function NotificationsScreen() {
  const { auth } = useSession();
  const [page, setPage] = useState(1);

  return (
    <div className="care-screen notifications-screen">
      <AccountHeading title="Notifications" eyebrow="Your activity">Updates about your cinema experience.</AccountHeading>
      <NotificationPage key={auth.account?.id + "|" + page} accountId={auth.account?.id} page={page} onPage={setPage}/>
    </div>
  );
}

function NotificationPage({ page, accountId, onPage }: { page: number; accountId?: string; onPage: (page: number) => void }) {
  const router = useRouter();
  const resource = useAccountResource(async () => {
    const response = await recommendationService.listNotifications({ page, pageSize });
    return { ...response, items: response.items.filter((item) => accountId && item.accountId === accountId) };
  }, [page, accountId]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const pending = useRef(false);

  async function mark(items: Notification[], href?: string) {
    if (!resource.data || pending.current || !items.length) return;
    pending.current = true;
    setBusy(true);
    setStatus("");
    setError("");

    try {
      const results = await Promise.allSettled(items.map(async ({ id }) => {
        await deadline(recommendationService.markNotificationRead(id));
        return id;
      }));
      const confirmedIds = new Set(results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []));
      resource.replace({
        ...resource.data,
        items: resource.data.items.map((item) => confirmedIds.has(item.id) ? { ...item, read: true } : item),
      });
      if (confirmedIds.size < items.length) {
        setError(confirmedIds.size ? "Some notifications could not be marked as read. Try again." : "Could not mark as read. Try again.");
        return;
      }
      setStatus(items.length === 1 ? "Notification marked as read." : "Notifications marked as read.");
      if (href) router.push(href);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <ResourceView resource={resource}>
      {(data) => {
        const unread = data.items.filter((item) => !item.read);
        const hasNext = data.total > page * data.pageSize;
        return (
          <>
            {data.items.length > 0 ? (
              <>
                <div className="care-notification-actions">
                  <button type="button" className="care-button secondary" disabled={busy || !unread.length} onClick={() => void mark(unread)}>
                    {busy ? "Updating…" : page > 1 || hasNext ? "Mark this page as read" : "Mark all as read"}
                  </button>
                </div>
                <ul className="care-notifications">
                  {data.items.map((item) => {
                    const href = notificationHref(item.href);
                    const date = new Date(item.createdAt);
                    return (
                      <li key={item.id} className="care-panel">
                        <span className="care-notification-dot" data-unread={!item.read} aria-label={item.read ? "Read" : "Unread"}/>
                        <div>
                          <h2>
                            {!href ? item.title : item.read ? <Link href={href}>{item.title}</Link> : (
                              <button type="button" disabled={busy} onClick={() => void mark([item], href)}>{item.title}</button>
                            )}
                          </h2>
                          {item.body && <p>{item.body}</p>}
                          {!href && item.href && <p>This destination is unavailable.</p>}
                        </div>
                        <div className="care-notification-meta">
                          {Number.isFinite(date.getTime()) && <time dateTime={item.createdAt}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(date)}</time>}
                          {!item.read && <button type="button" className="care-text-button" disabled={busy} onClick={() => void mark([item])}>Mark as read</button>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <section className="care-panel care-notification-empty">
                <h2>No notifications here yet</h2>
                <p>Account and viewing updates will appear here.</p>
                <Link className="care-text-button" href="/account/privacy">Privacy and notification settings</Link>
              </section>
            )}
            {error && <p role="alert" className="care-error">{error}</p>}
            {status && <p role="status" className="care-status">{status}</p>}
            {(page > 1 || hasNext) && (
              <nav aria-label="Notification pages" className="care-actions">
                <button type="button" className="care-button secondary" disabled={busy || page === 1} onClick={() => onPage(page - 1)}>Previous</button>
                <span>Page {page}</span>
                <button type="button" className="care-button secondary" disabled={busy || !hasNext} onClick={() => onPage(page + 1)}>Next</button>
              </nav>
            )}
          </>
        );
      }}
    </ResourceView>
  );
}
