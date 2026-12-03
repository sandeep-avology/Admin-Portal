"use client";

import Link from "next/link";
import { useState } from "react";
import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import { getCustomerOverview } from "../../services/dummyjson.service";

export default function CustomersPage() {
  const { data, error, loading } = useDummyData(getCustomerOverview);
  const [search, setSearch] = useState("");

  const customers = data?.users.filter((user) =>
    `${user.firstName} ${user.lastName} ${user.email} ${user.phone}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const customersWithCarts = data
    ? new Set(data.carts.map((cart) => cart.userId)).size
    : 0;

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Customers
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Customer profiles and their recent demo orders.
        </p>
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <CustomerMetric
              label="Customer accounts"
              value={data.userTotal}
              helper="Accounts in the demo directory"
            />
            <CustomerMetric
              label="Customers with recent carts"
              value={customersWithCarts}
              helper={`From ${data.carts.length} loaded carts`}
            />
          </div>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-4 sm:p-5">
              <div>
                <h3 className="font-semibold text-slate-900">Customer list</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Open a customer profile to see their contact details.
                </p>
              </div>
              <label className="block w-full sm:max-w-xs">
                <span className="sr-only">Search customers</span>
                <input
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400"
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customers"
                  type="search"
                  value={search}
                />
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Email</th>
                    <th className="px-5 py-3 font-semibold">Phone</th>
                    <th className="px-5 py-3 font-semibold">Orders</th>
                    <th className="px-5 py-3 font-semibold">Total spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customers?.map((customer) => {
                    const carts = data.carts.filter(
                      (cart) => cart.userId === customer.id,
                    );
                    const totalSpent = carts.reduce(
                      (total, cart) => total + cart.discountedTotal,
                      0,
                    );
                    return (
                      <tr
                        className="transition-colors hover:bg-slate-50/70"
                        key={customer.id}
                      >
                        <td className="px-5 py-3.5">
                          <Link
                            className="font-medium text-teal-700 hover:text-teal-900 hover:underline"
                            href={`/dashboard/users/${customer.id}`}
                          >
                            {customer.firstName} {customer.lastName}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {customer.email}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {customer.phone}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {carts.length}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">
                          {carts.length
                            ? `$${totalSpent.toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                  {customers?.length === 0 && (
                    <tr>
                      <td
                        className="px-5 py-10 text-center text-slate-500"
                        colSpan={5}
                      >
                        No customers match your search.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Spending totals use only carts in the loaded demo sample.
            </p>
          </section>
        </>
      )}
    </section>
  );
}

function CustomerMetric({
  label,
  value,
  helper,
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <h3 className="text-sm font-medium text-slate-500">{label}</h3>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-slate-500">{helper}</p>
    </article>
  );
}
