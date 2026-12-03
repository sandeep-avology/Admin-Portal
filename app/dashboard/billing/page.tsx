"use client";

import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import { getDashboardSummary } from "../../services/dummyjson.service";

export default function BillingPage() {
  const { data, error, loading } = useDummyData(getDashboardSummary);

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Billing
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Workspace plan and usage overview.
        </p>
      </header>

      <ApiState error={error} loading={loading} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Current plan</p>
              <h3 className="mt-1 text-xl font-semibold text-slate-900">
                Demo workspace
              </h3>
            </div>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              No billing provider
            </span>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">
            This project does not have subscription or payment processing
            configured. No charges or invoices are created.
          </p>
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h4 className="text-sm font-semibold text-slate-900">
              Workspace usage
            </h4>
            {data && (
              <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                <UsageMetric label="Products" value={data.productCount} />
                <UsageMetric label="Categories" value={data.categoryCount} />
                <UsageMetric label="Demo carts" value={data.orderCount} />
              </dl>
            )}
          </div>
        </section>

        <aside className="rounded-xl border border-teal-200 bg-teal-50 p-5 sm:p-6">
          <h3 className="font-semibold text-teal-950">Billing is inactive</h3>
          <p className="mt-2 text-sm leading-6 text-teal-900">
            Connect a billing provider before displaying real plans, invoices,
            payment methods, or account charges.
          </p>
        </aside>
      </div>
    </section>
  );
}

function UsageMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-slate-900">
        {value.toLocaleString()}
      </dd>
    </div>
  );
}
