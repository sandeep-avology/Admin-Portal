"use client";

import ApiState from "./ApiState";
import { useDummyData } from "../hooks/useDummyData";
import { getDashboardSummary } from "../services/dummyjson.service";

export default function DashboardOverview() {
  const { data, error, loading } = useDummyData(getDashboardSummary);

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of your store activity and inventory.
        </p>
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard label="Products" value={data.productCount} />
          <SummaryCard label="Categories" value={data.categoryCount} />
          <SummaryCard label="Demo orders (carts)" value={data.orderCount} />
          <SummaryCard
            label="Completed orders"
            value={data.completedOrderCount}
          />
          <SummaryCard label="Pending orders" value={data.pendingOrderCount} />
          <SummaryCard
            label="In progress"
            value={data.inProgressOrderCount}
          />
        </div>
      )}
    </section>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-800">
        {label.slice(0, 1)}
      </div>
      <h3 className="text-sm font-medium text-slate-500">{label}</h3>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>
    </article>
  );
}
