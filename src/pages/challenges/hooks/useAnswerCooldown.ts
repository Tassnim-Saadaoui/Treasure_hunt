import { useCallback, useEffect, useState } from 'react';

const COOLDOWN_DURATION_MS = 20_000;

function getStoredLockout(storageKey: string): number {
  const storedValue = window.sessionStorage.getItem(storageKey);
  const lockedUntil = Number(storedValue);
  if (!Number.isFinite(lockedUntil) || lockedUntil <= Date.now()) {
    window.sessionStorage.removeItem(storageKey);
    return 0;
  }
  return lockedUntil;
}

export function useAnswerCooldown(challengeKey: string) {
  const storageKey = `treasure-hunt:answer-lockout:${challengeKey}`;
  const [lockedUntil, setLockedUntil] = useState(() => getStoredLockout(storageKey));
  const [now, setNow] = useState(Date.now);
  const remainingSeconds = Math.ceil(Math.max(0, lockedUntil - now) / 1000);
  const isLocked = remainingSeconds > 0;

  useEffect(() => {
    if (!isLocked) return;

    const timerId = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= lockedUntil) {
        window.sessionStorage.removeItem(storageKey);
        setLockedUntil(0);
      }
    }, 250);
    return () => window.clearInterval(timerId);
  }, [isLocked, lockedUntil, storageKey]);

  const startCooldown = useCallback(() => {
    const nextLockedUntil = Date.now() + COOLDOWN_DURATION_MS;
    window.sessionStorage.setItem(storageKey, String(nextLockedUntil));
    setNow(Date.now());
    setLockedUntil(nextLockedUntil);
  }, [storageKey]);

  return { isLocked, remainingSeconds, startCooldown };
}
