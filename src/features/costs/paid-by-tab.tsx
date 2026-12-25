"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { buildPaidBy } from "@/lib/costs/calc";
import { type CostCurrency } from "@/lib/costs/constants";
import { formatMoney } from "@/lib/costs/money";
import { type Month, monthLabel, yearOf } from "@/lib/costs/month";
import { costsHref } from "@/lib/costs/route";
import { type CostEntryView, type CostItemView } from "@/lib/costs/views";

import { StatCard } from "./cost-bits";

const NOT_SET = "Not set";

/**
 * COST-10 Paid by tab: what each person paid in a year (or all time), then every payment,
 * newest month first. Each month links to the Month tab, where the payer is picked.
 */
export function PaidByTab({
  projectKey,
  year,
  allTime,
  thisMonth,
  items,
  entries,
  baseCurrency,
  onRangeChange,
}: {
  projectKey: string;
  year: number;
  allTime: boolean;
  thisMonth: Month;
  items: CostItemView[];
  entries: CostEntryView[];
  baseCurrency: CostCurrency;
  onRangeChange: (range: { year: number; allTime?: boolean }) => void;
}) {
  const money = (minor: number) => formatMoney(minor, baseCurrency);
  const view = buildPaidBy({ items, entries });
  const range = allTime ? "All time" : String(year);
  const thisYear = yearOf(thisMonth);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {allTime ? null : (
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Previous year (${year - 1})`}
              onClick={() => onRangeChange({ year: year - 1 })}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
          )}
          <h2 className="min-w-20 text-center text-lg font-medium" aria-live="polite">
            {range}
          </h2>
          {allTime ? null : (
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Next year (${year + 1})`}
              onClick={() => onRangeChange({ year: year + 1 })}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          )}
          {!allTime && year !== thisYear ? (
            <Button variant="link" size="sm" onClick={() => onRangeChange({ year: thisYear })}>
              This year
            </Button>
          ) : null}
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-pressed={allTime}
          onClick={() => onRangeChange({ year, allTime: !allTime })}
        >
          All time
        </Button>
      </div>

      {view.estimates > 0 ? (
        <p className="text-sm text-muted-foreground">
          {view.estimates === 1 ? "1 estimate is" : `${view.estimates} estimates are`} not counted.
          Mark an amount as Actual on the Month tab once it is paid.
        </p>
      ) : null}

      {view.payments.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {allTime ? "No payments yet." : `No payments in ${year}.`}
        </p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {view.payers.map((payer) => (
              <StatCard
                key={payer.userId ?? "none"}
                label={payer.name ?? NOT_SET}
                value={money(payer.total)}
                detail={payer.payments === 1 ? "1 payment" : `${payer.payments} payments`}
              />
            ))}
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[44rem] text-sm">
              <caption className="sr-only">
                Payments, {range}, with who paid each; totals in {baseCurrency}
              </caption>
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-medium">
                    Item
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Month
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    Amount
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    In {baseCurrency}
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Paid by
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.payments.map(({ item, entry }) => (
                  <tr key={entry.id} className="border-b last:border-b-0">
                    <th scope="row" className="px-3 py-2 text-left font-medium">
                      {item.name}
                    </th>
                    <td className="px-2 py-2 whitespace-nowrap">
                      <Link
                        href={costsHref(projectKey, { month: entry.month })}
                        className="hover:underline"
                      >
                        {monthLabel(entry.month)}
                      </Link>
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap tabular-nums">
                      {formatMoney(entry.amountMinor, entry.currency)}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap tabular-nums">
                      {money(entry.baseAmountMinor)}
                    </td>
                    <td className="px-2 py-2">
                      {entry.paidByName ?? <span className="text-muted-foreground">{NOT_SET}</span>}
                    </td>
                    <td className="px-2 py-2 text-muted-foreground">{entry.notes}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t font-medium">
                  <th scope="row" colSpan={3} className="px-3 py-2 text-left">
                    Total
                  </th>
                  <td className="px-2 py-2 text-right whitespace-nowrap tabular-nums">
                    {money(view.total)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
