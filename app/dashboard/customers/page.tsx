"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ApiState from "../../components/ApiState";
import MetricCard from "../../components/MetricCard";
import PageHeader from "../../components/PageHeader";
import SearchField from "../../components/SearchField";
import { useDummyData } from "../../hooks/useDummyData";
import { getCustomerOverview } from "../../services/dummyjson.service";
import { formatCurrency } from "../../utils/format";
import { matchesSearch } from "../../utils/search";

export default function CustomersPage() {
  const { data, error, loading } = useDummyData(getCustomerOverview);
  const [search, setSearch] = useState("");

  const ordersByCustomer = useMemo(() => {
    const totals = new Map<number, { count: number; spent: number }>();

    for (const cart of data?.carts ?? []) {
      const current = totals.get(cart.userId) ?? { count: 0, spent: 0 };
      totals.set(cart.userId, {
        count: current.count + 1,
        spent: current.spent + cart.discountedTotal,
      });
    }

    return totals;
  }, [data?.carts]);

  const customers = data?.users.filter((user) =>
    matchesSearch(search, user.firstName, user.lastName, user.email, user.phone),
  );
  const customersWithCarts = ordersByCustomer.size;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Customers"
        description="Customer profiles and their recent demo orders."
      />

      <ApiState error={error} loading={loading} />

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard
              label="Customer accounts"
              value={data.userTotal}
              description="Accounts in the demo directory"
            />
            <MetricCard
              label="Customers with recent carts"
              value={customersWithCarts}
              description={`From ${data.carts.length} loaded carts`}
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
              <SearchField
                className="w-full sm:max-w-xs"
                label="Search customers"
                onChange={setSearch}
                placeholder="Search customers"
                value={search}
              />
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
                    const orderSummary = ordersByCustomer.get(customer.id);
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
                          {orderSummary?.count ?? 0}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-slate-900">
                          {orderSummary ? formatCurrency(orderSummary.spent) : "—"}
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
