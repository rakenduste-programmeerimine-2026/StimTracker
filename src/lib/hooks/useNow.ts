import { useEffect, useState } from "react";

// Current time that updates every `intervalMs`, so estimates stay fresh
// while the page is open. Starts as null on the server and on the first
// client render, so server and client HTML match. When `refreshKey` changes
// (e.g. the list of intakes), the time is read again at once: an intake
// added a moment ago is otherwise "in the future" until the next tick.
export function useNow(intervalMs = 60_000, refreshKey?: unknown): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs, refreshKey]);

  return now;
}
