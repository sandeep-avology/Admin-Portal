"use client";

import { useState } from "react";
import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import { getCarts } from "../../services/dummyjson.service";

type OrderStatus = "Pending" | "Processing" | "Delivered" | "Cancelled";
type StatusFilter = "All Orders" | OrderStatus;

const statusFilters: StatusFilter[] = [
  "All Orders",
  "Pending",
  "Processing",
  "Delivered",
  "Cancelled",
];

function getOrderStatus(orderId: number): OrderStatus {
  const position = (orderId - 1) % 20;
  if (position < 12) return "Delivered";
  if (position < 17) return "Pending";
  if (position < 19) return "Processing";
  return "Cancelled";
}

function getStatusCount(total: number, status: OrderStatus): number {
  const delivered = Math.floor(total * 0.6);
  const pending = Math.floor(total * 0.25);
  const cancelled = Math.floor(total * 0.05);

  switch (status) {
    case "Delivered":
      return delivered;
    case "Pending":
      return pending;
    case "Cancelled":
      return cancelled;
    case "Processing":
      return total - delivered - pending - cancelled;
  }
}

function getStatusClasses(status: OrderStatus): string {
  switch (status) {
    case "Delivered":
      return "bg-green-100 text-green-700";
    case "Pending":
      return "bg-orange-100 text-orange-700";
    case "Processing":
      return "bg-blue-100 text-blue-700";
    case "Cancelled":
      return "bg-red-100 text-red-700";
  }
}

export default function OrdersPage() {
  const { data, error, loading } = useDummyData(getCarts);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<StatusFilter>("All Orders");

  const visibleCarts = data?.carts.filter((cart) => {
    const matchesSearch = `${cart.id} ${cart.userId}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesFilter =
      activeFilter === "All Orders" || getOrderStatus(cart.id) === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <section className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Orders</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all customer orders.
          </p>
        </div>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
          Admin Panel
        </span>
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <OrderMetric label="Total Orders" value={data.total} />
            <OrderMetric
              label="Pending Orders"
              value={getStatusCount(data.total, "Pending")}
              description="Awaiting processing"
            />
            <OrderMetric
              label="Delivered"
              value={getStatusCount(data.total, "Delivered")}
              description="Successfully delivered"
              descriptionColor="text-green-700"
            />
            <OrderMetric
              label="Cancelled"
              value={getStatusCount(data.total, "Cancelled")}
              description="Cancelled orders"
              descriptionColor="text-red-600"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40 sm:p-5">
            <h3 className="font-semibold text-slate-900">Recent Orders</h3>
            <input
              aria-label="Search order or customer"
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order or customer..."
              value={search}
            />
            <div className="flex flex-wrap gap-2">
              {statusFilters.map((filter) => (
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
                        ${cart.discountedTotal.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium ${getStatusClasses(status)}`}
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

function OrderMetric({
  label,
  value,
  description,
  descriptionColor = "text-gray-600",
}: {
  label: string;
  value: number;
  description?: string;
  descriptionColor?: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <h3 className="text-sm font-medium text-slate-500">{label}</h3>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{value.toLocaleString()}</p>
      {description && (
        <p className={`mt-2 text-xs ${descriptionColor}`}>{description}</p>
      )}
    </article>
  );
}
