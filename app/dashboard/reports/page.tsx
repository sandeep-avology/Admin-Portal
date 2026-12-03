"use client";

import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import {
  getCategories,
  getCarts,
  getProducts,
} from "../../services/dummyjson.service";

async function loadReportData() {
  const [products, categories, carts] = await Promise.all([
    getProducts(30),
    getCategories(),
    getCarts(30),
  ]);
  const categoryCounts = products.products.reduce<Record<string, number>>(
    (counts, product) => {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
      return counts;
    },
    {},
  );

  return {
    productTotal: products.total,
    categoryTotal: categories.length,
    orderTotal: carts.total,
    sampleSales: carts.carts.reduce(
      (total, cart) => total + cart.discountedTotal,
      0,
    ),
    categoryCounts: Object.entries(categoryCounts).sort(
      ([, firstCount], [, secondCount]) => secondCount - firstCount,
    ),
    loadedProductCount: products.products.length,
    loadedCartCount: carts.carts.length,
  };
}

export default function ReportsPage() {
  const { data, error, loading } = useDummyData(loadReportData);
  const largestCategoryCount = Math.max(
    1,
    ...(data?.categoryCounts.map(([, count]) => count) ?? []),
  );

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Reports
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          A snapshot of catalog and demo order activity.
        </p>
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ReportMetric label="Products" value={data.productTotal} />
            <ReportMetric label="Categories" value={data.categoryTotal} />
            <ReportMetric label="Demo orders" value={data.orderTotal} />
            <ReportMetric
              label="Sales in loaded sample"
              value={`$${data.sampleSales.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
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
              {data.categoryCounts.slice(0, 8).map(([category, count]) => (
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

function ReportMetric({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <h3 className="text-sm font-medium text-slate-500">{label}</h3>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
    </article>
  );
}
