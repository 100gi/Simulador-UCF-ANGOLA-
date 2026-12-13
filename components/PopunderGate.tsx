'use client';

import { useEffect } from 'react';

const POPUNDER_SRC =
  'https://abscloud.org/1/275ec7d95d93d3df445400a31b3a374b';
const STORAGE_KEY = 'multacerta_ao_popunder_last_ts_v1';
const COOKIE_NAME = 'multacerta_popunder_ts';
const COOLDOWN_HOURS = 24;
const COOLDOWN_MS = COOLDOWN_HOURS * 60 * 60 * 1000;

function readCookieTimestamp(): number {
  try {
    const match = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${COOKIE_NAME}=`));
    if (!match) return 0;
    const val = Number(match.split('=')[1]);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function getLastPopunderTimestamp(): number {
  let lsTs = 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    if (Number.isFinite(parsed) && parsed > 0) {
      lsTs = parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  const cookieTs = readCookieTimestamp();
  return Math.max(lsTs, cookieTs);
}

function savePopunderTimestamp(ts: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(ts));
  } catch {
    // Ignore storage write errors
  }
  try {
    const maxAgeSeconds = COOLDOWN_HOURS * 60 * 60;
    document.cookie = `${COOKIE_NAME}=${ts}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
  } catch {
    // Ignore cookie write errors
  }
}

export default function PopunderGate() {
  useEffect(() => {
    const now = Date.now();
    const lastTs = getLastPopunderTimestamp();
    if (lastTs > 0 && now - lastTs < COOLDOWN_MS) {
      return;
    }

    let recorded = false;
    let cleanupInteraction: (() => void) | null = null;

    function markShown() {
      if (recorded) return;
      recorded = true;
      savePopunderTimestamp(Date.now());
      cleanupInteraction?.();
      cleanupInteraction = null;
    }

    function armInteractionListeners() {
      if (recorded || cleanupInteraction) return;
      const onInteract = () => markShown();
      window.addEventListener('click', onInteract, { capture: true, once: true });
      window.addEventListener('pointerdown', onInteract, {
        capture: true,
        once: true,
      });
      window.addEventListener('blur', onInteract, { once: true });
      cleanupInteraction = () => {
        window.removeEventListener('click', onInteract, { capture: true });
        window.removeEventListener('pointerdown', onInteract, { capture: true });
        window.removeEventListener('blur', onInteract);
      };
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${POPUNDER_SRC}"]`
    );

    if (existing) {
      armInteractionListeners();
      return () => {
        cleanupInteraction?.();
      };
    }

    const script = document.createElement('script');
    script.src = POPUNDER_SRC;
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.onload = () => {
      armInteractionListeners();
    };
    document.head.appendChild(script);

    return () => {
      cleanupInteraction?.();
    };
  }, []);

  return null;
}
