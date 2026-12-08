import { requireRole } from "@/lib/auth";
import { type ItemStatus } from "@/lib/constants";
import { getReportsSummary } from "@/lib/services/queries";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/ui/badge";
import { ChartIcon, InboxIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import Link from "next/link";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

function money(value: number) {
  return `₱${value.toLocaleString("en-PH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ historyPage?: string; rejectionPage?: string }>;
}) {
  const user = await requireRole("ADMIN");
  const params = await searchParams;
  const historyPageParam = Number(params.historyPage ?? "1");
  const rejectionPageParam = Number(params.rejectionPage ?? "1");
  const historyPage = Number.isFinite(historyPageParam) && historyPageParam > 0 ? Math.floor(historyPageParam) : 1;
  const rejectionPage = Number.isFinite(rejectionPageParam) && rejectionPageParam > 0 ? Math.floor(rejectionPageParam) : 1;

  const summary = await getReportsSummary({
    rejectionLimit: PAGE_SIZE,
    historyLimit: PAGE_SIZE,
    historyPage,
    rejectionPage,
  });
  const {
    counts,
    revenue,
    rejectionReasons,
    statusHistory: history,
    totalItems,
    historyTotal,
    rejectionTotal,
  } = summary;

  const historyTotalPages = Math.max(1, Math.ceil(historyTotal / PAGE_SIZE));
  const rejectionTotalPages = Math.max(1, Math.ceil(rejectionTotal / PAGE_SIZE));

  function hrefFor(updates: { historyPage?: number; rejectionPage?: number }) {
    const next = new URLSearchParams();
    const hp = updates.historyPage ?? historyPage;
    const rp = updates.rejectionPage ?? rejectionPage;
    if (hp > 1) next.set("historyPage", String(hp));
    if (rp > 1) next.set("rejectionPage", String(rp));
    const qs = next.toString();
    return qs ? `/reports?${qs}` : "/reports";
  }

  const countFor = (status: ItemStatus) => counts[status] ?? 0;
  const valueFor = (status: ItemStatus) =>
    summary.totals.find((row) => row.status === status)?.value ?? 0;

  return (
    <AppShell
      user={user}
      title="Status Reports"
      subtitle={`Current snapshot of ${totalItems} item${totalItems === 1 ? "" : "s"}`}
      actions={
        <span className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-3.5 py-2.5 text-[12px] text-muted">
          <ChartIcon className="h-4 w-4 text-brand" />
          Live data
        </span>
      }
    >
      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Pending", value: String(countFor("Pending")), hint: "Waiting for review" },
          { label: "In Stock", value: String(countFor("In Stock")), hint: "Available to sell" },
          { label: "Sold", value: String(countFor("Sold")), hint: "All time" },
          { label: "Revenue", value: money(revenue), hint: "From sold items" },
        ].map((card) => (
          <div key={card.label} className="card p-5">
            <p className="label-caps">{card.label}</p>
            <p className="mt-4 font-display text-[30px] leading-none text-ink">
              {card.value}
            </p>
            <p className="mt-2 text-[11.5px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <section className="card mt-3.5 overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <p className="label-caps">Inventory by status</p>
        </div>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-panel/40">
              {["Status", "Items", "Value"].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["Pending", "In Stock", "Sold"] as const).map((status) => (
              <tr key={status} className="border-b border-line-soft last:border-b-0">
                <td className="px-4 py-3.5">
                  <StatusBadge status={status} />
                </td>
                <td className="px-4 py-3.5 text-[13px] font-medium text-ink">
                  {countFor(status)}
                </td>
                <td className="px-4 py-3.5 text-[12.5px] text-ink/80">
                  {money(valueFor(status))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card mt-3.5 overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <p className="label-caps">Rejection reasons</p>
          <p className="mt-1 text-[11.5px] text-muted">
            Latest reason recorded on each item
          </p>
        </div>

        {rejectionReasons.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <InboxIcon className="mx-auto h-8 w-8 text-muted/60" />
            <p className="mt-2 text-[12.5px] text-muted">No rejected items recorded.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-panel/40">
                  {["Item", "Category", "Reason", "Recorded"].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rejectionReasons.map((item) => (
                  <tr key={item.id} className="border-b border-line-soft last:border-b-0">
                    <td className="px-4 py-3.5">
                      <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                      <p className="font-mono text-[11px] text-muted">
                        ITM-{String(item.id).padStart(3, "0")} · {item.brand}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[12.5px] text-ink/80">
                      {item.category}
                    </td>
                    <td className="px-4 py-3.5 text-[12.5px] text-danger">
                      {item.rejectionReason}
                    </td>
                    <td className="px-4 py-3.5 text-[11.5px] text-muted">
                      {formatDate(item.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[11.5px] text-muted">
          <span>
            {rejectionTotal} rejection{rejectionTotal === 1 ? "" : "s"} · Page {rejectionPage} of {rejectionTotalPages}
          </span>
          <div className="flex items-center gap-2">
            {rejectionPage > 1 ? (
              <Link href={hrefFor({ rejectionPage: rejectionPage - 1 })} className="btn-ghost gap-1 px-3 py-1.5 text-[11.5px]">
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-line-soft px-3 py-1.5 text-[11.5px] text-muted/60">
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </span>
            )}
            {rejectionPage < rejectionTotalPages ? (
              <Link href={hrefFor({ rejectionPage: rejectionPage + 1 })} className="btn-ghost gap-1 px-3 py-1.5 text-[11.5px]">
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-line-soft px-3 py-1.5 text-[11.5px] text-muted/60">
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="card mt-3.5 overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <p className="label-caps">Status history</p>
          <p className="mt-1 text-[11.5px] text-muted">
            All status changes across items
          </p>
        </div>

        {history.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-[12.5px] text-muted">No status changes logged yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-panel/40">
                  {["When", "Item", "Change", "By", "Reason"].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((log) => (
                  <tr key={log.id} className="table-row-zebra border-b border-line-soft last:border-b-0">
                    <td className="px-4 py-3.5 text-[11.5px] text-muted">
                      {formatDate(log.changedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-[12.5px] font-medium text-ink">{log.itemName}</p>
                      <p className="font-mono text-[11px] text-muted">
                        ITM-{String(log.itemId).padStart(3, "0")} · {log.itemBrand}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-[11.5px] text-ink/80">
                      {log.oldStatus ? `${log.oldStatus} → ${log.newStatus}` : "Created"}
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-ink/80">
                      {log.changedBy}
                    </td>
                    <td className="px-4 py-3.5 text-[11.5px] text-muted">
                      {log.reason ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[11.5px] text-muted">
          <span>
            {historyTotal} change{historyTotal === 1 ? "" : "s"} · Page {historyPage} of {historyTotalPages}
          </span>
          <div className="flex items-center gap-2">
            {historyPage > 1 ? (
              <Link href={hrefFor({ historyPage: historyPage - 1 })} className="btn-ghost gap-1 px-3 py-1.5 text-[11.5px]">
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-line-soft px-3 py-1.5 text-[11.5px] text-muted/60">
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                Previous
              </span>
            )}
            {historyPage < historyTotalPages ? (
              <Link href={hrefFor({ historyPage: historyPage + 1 })} className="btn-ghost gap-1 px-3 py-1.5 text-[11.5px]">
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-xl border border-line-soft px-3 py-1.5 text-[11.5px] text-muted/60">
                Next
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
