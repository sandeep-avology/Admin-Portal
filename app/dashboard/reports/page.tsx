"use client";

import ApiState from "../../components/ApiState";
import MetricCard from "../../components/MetricCard";
import PageHeader from "../../components/PageHeader";
import { useDummyData } from "../../hooks/useDummyData";
import { getReportSummary } from "../../services/dummyjson.service";
import { formatCurrency } from "../../utils/format";

export default function ReportsPage() {
  const { data, error, loading } = useDummyData(getReportSummary);
  const largestCategoryCount = data
    ? Math.max(1, ...data.categoryCounts.map(({ count }) => count))
    : 1;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Reports"
        description="A snapshot of catalog and demo order activity."
      />

      <ApiState error={error} loading={loading} />

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Products" value={data.productTotal} />
            <MetricCard label="Categories" value={data.categoryTotal} />
            <MetricCard label="Demo orders" value={data.orderTotal} />
            <MetricCard
              label="Sales in loaded sample"
              value={formatCurrency(data.sampleSales)}
            />
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
            <div className="mb-5">
              <h3 className="font-semibold text-slate-900">
                Product mix by category
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Based on {data.loadedProductCount} products loaded for this report.
              </p>
            </div>
            <div className="space-y-4">
              {data.categoryCounts.slice(0, 8).map(({ category, count }) => (
                <div
                  className="grid grid-cols-[minmax(90px,140px)_1fr_32px] items-center gap-3"
                  key={category}
                >
                  <span className="truncate text-sm capitalize text-slate-600">
                    {category.replaceAll("-", " ")}
                  </span>
                  <div
                    aria-label={`${count} products in ${category}`}
                    className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                    role="img"
                  >
                    <div
                      className="h-full rounded-full bg-teal-700"
                      style={{
                        width: `${(count / largestCategoryCount) * 100}%`,
                      }}
                    />
                  </div>
                  <span className="text-right text-sm font-medium text-slate-700">
                    {count}
                  </span>
                </div>
              ))}
              {data.categoryCounts.length === 0 && (
                <p className="text-sm text-slate-500">
                  No product data is available for this report.
                </p>
              )}
            </div>
          </section>

          <p className="text-xs text-slate-500">
            Sales and category breakdowns use the loaded demo sample (
            {data.loadedCartCount} carts and {data.loadedProductCount} products),
            not a complete financial report.
          </p>
        </>
      )}
    </section>
  );
}
