"use client";

import { useState } from "react";
import ApiState from "../../components/ApiState";
import MetricCard from "../../components/MetricCard";
import PageHeader from "../../components/PageHeader";
import SearchField from "../../components/SearchField";
import { useDummyData } from "../../hooks/useDummyData";
import { getCarts } from "../../services/dummyjson.service";
import { formatCurrency } from "../../utils/format";
import { matchesSearch } from "../../utils/search";

type OrderStatus = "Pending" | "Processing" | "Delivered" | "Cancelled";
type StatusFilter = "All Orders" | OrderStatus;

const STATUS_FILTERS: StatusFilter[] = [
  "All Orders",
  "Pending",
  "Processing",
  "Delivered",
  "Cancelled",
];

const STATUS_SHARES: Record<OrderStatus, number> = {
  Delivered: 0.6,
  Pending: 0.25,
  Processing: 0.1,
  Cancelled: 0.05,
};

const STATUS_CLASSES: Record<OrderStatus, string> = {
  Delivered: "bg-green-100 text-green-700",
  Pending: "bg-orange-100 text-orange-700",
  Processing: "bg-blue-100 text-blue-700",
  Cancelled: "bg-red-100 text-red-700",
};

function getOrderStatus(orderId: number): OrderStatus {
  const position = (orderId - 1) % 20;
  if (position < 12) return "Delivered";
  if (position < 17) return "Pending";
  if (position < 19) return "Processing";
  return "Cancelled";
}

function getStatusCount(total: number, status: OrderStatus): number {
  const counts = {
    Delivered: Math.floor(total * STATUS_SHARES.Delivered),
    Pending: Math.floor(total * STATUS_SHARES.Pending),
    Cancelled: Math.floor(total * STATUS_SHARES.Cancelled),
  };

  if (status === "Processing") {
    return total - counts.Delivered - counts.Pending - counts.Cancelled;
  }

  return counts[status];
}

export default function OrdersPage() {
  const { data, error, loading } = useDummyData(getCarts);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("All Orders");

  const visibleCarts = data?.carts.filter((cart) => {
    const matchesFilter =
      activeFilter === "All Orders" || getOrderStatus(cart.id) === activeFilter;
    return matchesSearch(search, String(cart.id), String(cart.userId)) &&
      matchesFilter;
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Orders"
        description="Manage and track all customer orders."
      />

      <ApiState error={error} loading={loading} />

      {data && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Total orders" value={data.total} />
            <MetricCard
              label="Pending orders"
              value={getStatusCount(data.total, "Pending")}
              description="Awaiting processing"
            />
            <MetricCard
              label="Delivered"
              value={getStatusCount(data.total, "Delivered")}
              description="Successfully delivered"
              descriptionTone="positive"
            />
            <MetricCard
              label="Cancelled"
              value={getStatusCount(data.total, "Cancelled")}
              description="Cancelled orders"
              descriptionTone="negative"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
            <h3 className="font-semibold text-slate-900">Recent Orders</h3>
            <SearchField
              label="Search order or customer"
              onChange={setSearch}
              placeholder="Search order or customer..."
              value={search}
            />
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((filter) => (
                <button
                  aria-pressed={activeFilter === filter}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    activeFilter === filter
                      ? "bg-teal-100 text-teal-800"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  type="button"
                >
                  {filter}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100 border-t border-slate-200">
              {visibleCarts?.map((cart) => {
                const status = getOrderStatus(cart.id);
                return (
                  <article
                    className="flex items-center justify-between gap-4 py-4"
                    key={cart.id}
                  >
                    <div>
                      <h4 className="font-semibold text-slate-900">#ORD-{cart.id}</h4>
                      <p className="mt-1 text-sm text-slate-500">
                        Customer #{cart.userId} · {cart.totalProducts} products
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold text-slate-900">
                        {formatCurrency(cart.discountedTotal)}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium ${STATUS_CLASSES[status]}`}
                      >
                        {status}
                      </span>
                    </div>
                  </article>
                );
              })}
              {visibleCarts?.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No orders match your search.
                </p>
              )}
            </div>
            <p className="text-sm text-slate-500">
              Showing {visibleCarts?.length ?? 0} of {data.total} orders
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
