'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

const CHANNEL_NAME = 'ikoniz-site-content-updated';
export const SITE_CONTENT_UPDATED_EVENT = 'ikoniz:site-content-updated';
let updateChannel: BroadcastChannel | null = null;

export function notifySiteContentUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SITE_CONTENT_UPDATED_EVENT));
  if (typeof BroadcastChannel === 'undefined') return;

  if (!updateChannel) updateChannel = new BroadcastChannel(CHANNEL_NAME);
  updateChannel.postMessage('refresh');
}

export function SiteContentSync({
  initialDbConnected = true,
}: {
  initialDbConnected?: boolean;
} = {}) {
  const router = useRouter();
  const hasAutoRefreshedRef = useRef(false);

  // Sync cross-tab admin CMS edits
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;

    const channel = new BroadcastChannel(CHANNEL_NAME);
    const refresh = (event: MessageEvent<string>) => {
      if (event.data === 'refresh') {
        router.refresh();
        window.dispatchEvent(new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: { remote: true } }));
      }
    };
    channel.addEventListener('message', refresh);

    return () => {
      channel.removeEventListener('message', refresh);
      channel.close();
    };
  }, [router]);

  // If initial SSR render fell back before MongoDB connected, auto-refresh once DB is ready
  useEffect(() => {
    if (initialDbConnected || hasAutoRefreshedRef.current) return;

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 8;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const checkConnection = async () => {
      if (cancelled || hasAutoRefreshedRef.current) return;
      attempts += 1;

      try {
        const res = await fetch('/api/db-status', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { connected?: boolean };
          if (data.connected && !cancelled && !hasAutoRefreshedRef.current) {
            hasAutoRefreshedRef.current = true;
            router.refresh();
            window.dispatchEvent(new CustomEvent(SITE_CONTENT_UPDATED_EVENT, { detail: { dbRecovered: true } }));
            return;
          }
        }
      } catch {
        // Ignore transient network errors during bounded check
      }

      if (!cancelled && attempts < maxAttempts) {
        timerId = setTimeout(checkConnection, 1500);
      }
    };

    timerId = setTimeout(checkConnection, 600);

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [initialDbConnected, router]);

  return null;
}
