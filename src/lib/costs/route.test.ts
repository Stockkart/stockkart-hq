import { describe, expect, it } from "vitest";

import { costsHref, entriesRange, parseCostRoute } from "./route";

describe("costs route: Paid by tab (COST-10)", () => {
  const params = (href: string) =>
    Object.fromEntries(new URL(href, "http://hq.test").searchParams.entries());

  it("round-trips a year and all time, and loads exactly those months", () => {
    const year = parseCostRoute(
      params(costsHref("STK", { tab: "paid-by", year: 2025 })),
      "2026-12",
    );
    expect(year).toMatchObject({ tab: "paid-by", year: 2025, allTime: false });
    expect(entriesRange(year, "2026-12")).toEqual({ from: "2025-01", to: "2025-12" });

    const all = parseCostRoute(
      params(costsHref("STK", { tab: "paid-by", year: 2025, allTime: true })),
      "2026-12",
    );
    expect(all).toMatchObject({ year: 2025, allTime: true });
    expect(entriesRange(all, "2026-12")).toEqual({ from: "2000-01", to: "2100-12" });
  });
});
