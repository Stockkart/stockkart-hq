// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type CostSettingsView } from "@/lib/costs/views";
import { fakeEntry, fakeItem } from "@/test/cost-fixtures";

import { MonthTab } from "./month-tab";
import { PaidByTab } from "./paid-by-tab";

const { setCostEntryAction } = vi.hoisted(() => ({ setCostEntryAction: vi.fn() }));
vi.mock("@/server/actions/costs", () => ({
  setCostEntryAction,
  clearCostEntryAction: vi.fn(),
  copyLastMonthAction: vi.fn(),
}));

const settings: CostSettingsView = {
  baseCurrency: "INR",
  monthlyBudgetMinor: null,
  reminderDay: 1,
  reminderUserIds: [],
  defaultUsdToInr: null,
  saved: true,
  leadId: null,
  hasEntries: true,
};
const users = [
  { id: "u1", name: "Ada", email: "ada@example.com" },
  { id: "u2", name: "Bob", email: "bob@example.com" },
];
const tool = fakeItem({ name: "Tool" });
const unpaid = fakeItem({ name: "Empty" });

describe("Month tab: Paid by (COST-10)", () => {
  beforeEach(() => {
    setCostEntryAction.mockReset().mockResolvedValue({ ok: true, data: {} });
    render(
      <MonthTab
        projectKey="STK"
        month="2026-10"
        thisMonth="2026-10"
        items={[tool, unpaid]}
        entries={[
          fakeEntry(tool, "2026-10", 2000, "actual", {
            notes: "keep",
            paidById: "u1",
            paidByName: "Ada",
          }),
        ]}
        settings={settings}
        reminder={null}
        users={users}
        runRate={false}
        onRunRateChange={vi.fn()}
        onMonthChange={vi.fn()}
      />,
    );
  });

  it("changes the payer and keeps the rest of the entry", async () => {
    fireEvent.click(screen.getByRole("combobox", { name: "Tool paid by" }));
    fireEvent.click(await screen.findByRole("option", { name: /Bob/ }));
    await waitFor(() => expect(setCostEntryAction).toHaveBeenCalledTimes(1));
    expect(setCostEntryAction).toHaveBeenCalledWith(
      expect.objectContaining({ paidById: "u2", amountMinor: 2000, kind: "actual", notes: "keep" }),
    );
  });

  it("needs an amount first", () => {
    expect(screen.getByRole("combobox", { name: "Empty paid by" })).toBeDisabled();
  });
});

describe("Paid by tab (COST-10)", () => {
  it("shows totals per person, the payments and the estimates left out", () => {
    const onRangeChange = vi.fn();
    render(
      <PaidByTab
        projectKey="STK"
        year={2026}
        allTime={false}
        thisMonth="2026-10"
        items={[tool]}
        entries={[
          fakeEntry(tool, "2026-08", 1500, "actual", { paidById: "u1", paidByName: "Ada" }),
          fakeEntry(tool, "2026-09", 700),
          fakeEntry(tool, "2026-10", 900, "estimate"),
        ]}
        baseCurrency="INR"
        onRangeChange={onRangeChange}
      />,
    );
    expect(screen.getByRole("row", { name: /August 2026.*Ada/ })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /September 2026.*Not set/ })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /^Total/ })).toHaveTextContent("₹22.00");
    expect(screen.getByText(/1 estimate is not counted/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "All time" }));
    expect(onRangeChange).toHaveBeenCalledWith({ year: 2026, allTime: true });
  });
});
