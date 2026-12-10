import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNow } from "@/lib/hooks/useNow";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-10T10:00:00.000Z"));
});
afterEach(() => vi.useRealTimers());

describe("useNow", () => {
  it("reads the clock again when the refresh key changes", () => {
    const { result, rerender } = renderHook(({ key }) => useNow(60_000, key), { initialProps: { key: 1 } });
    expect(result.current?.toISOString()).toBe("2026-12-10T10:00:00.000Z");

    // 20 s later, before the next tick: an intake was just added.
    vi.setSystemTime(new Date("2026-12-10T10:00:20.000Z"));
    rerender({ key: 2 });
    expect(result.current?.toISOString()).toBe("2026-12-10T10:00:20.000Z");
  });

  it("keeps the same time while the key stays the same", () => {
    const { result, rerender } = renderHook(({ key }) => useNow(60_000, key), { initialProps: { key: 1 } });
    vi.setSystemTime(new Date("2026-12-10T10:00:20.000Z"));
    rerender({ key: 1 });
    expect(result.current?.toISOString()).toBe("2026-12-10T10:00:00.000Z");
  });
});
