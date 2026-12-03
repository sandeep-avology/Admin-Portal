"use client";

import ApiState from "./ApiState";
import MetricCard from "./MetricCard";
import PageHeader from "./PageHeader";
import { useDummyData } from "../hooks/useDummyData";
import { getDashboardSummary } from "../services/dummyjson.service";

export default function DashboardOverview() {
  const { data, error, loading } = useDummyData(getDashboardSummary);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your store activity and inventory."
      />

      <ApiState error={error} loading={loading} />

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <MetricCard label="Products" value={data.productCount} />
          <MetricCard label="Categories" value={data.categoryCount} />
          <MetricCard label="Demo orders (carts)" value={data.orderCount} />
          <MetricCard
            label="Completed orders"
            value={data.completedOrderCount}
          />
          <MetricCard label="Pending orders" value={data.pendingOrderCount} />
          <MetricCard
            label="In progress"
            value={data.inProgressOrderCount}
          />
        </div>
      )}
    </section>
  );
}
