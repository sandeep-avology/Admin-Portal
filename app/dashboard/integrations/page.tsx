"use client";

import ApiState from "../../components/ApiState";
import PageHeader from "../../components/PageHeader";
import { useDummyData } from "../../hooks/useDummyData";
import { getCategories } from "../../services/dummyjson.service";

async function checkDummyJsonConnection() {
  const categories = await getCategories();
  return { categoryCount: categories.length };
}

export default function IntegrationsPage() {
  const { data, error, loading } = useDummyData(checkDummyJsonConnection);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Integrations & API"
        description="Review the services connected to this demo workspace."
      />

      <ApiState error={error} loading={loading} />

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-slate-900">DummyJSON</h3>
              <p className="mt-1 text-sm text-slate-500">
                Product, category, cart, and user demo data.
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                data
                  ? "bg-green-50 text-green-700"
                  : error
                    ? "bg-red-50 text-red-700"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {data ? "Available" : error ? "Unavailable" : "Checking"}
            </span>
          </div>
          <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Base URL</dt>
              <dd className="font-medium text-slate-800">dummyjson.com</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Connection check</dt>
              <dd className="font-medium text-slate-800">
                {data ? `${data.categoryCount} categories loaded` : "Products API"}
              </dd>
            </div>
          </dl>
          <a
            className="mt-5 inline-flex text-sm font-medium text-teal-700 hover:text-teal-900 hover:underline"
            href="https://dummyjson.com"
            rel="noreferrer"
            target="_blank"
          >
            View API documentation
          </a>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-6">
          <h3 className="font-semibold text-slate-900">Other integrations</h3>
          <p className="mt-1 text-sm text-slate-500">
            No external services are configured for this demo.
          </p>
          <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
            {OTHER_INTEGRATIONS.map((integration) => (
              <IntegrationRow key={integration.name} {...integration} />
            ))}
          </div>
        </article>
      </div>

      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        This demo uses a public sample API. Do not enter production API keys or
        sensitive credentials here.
      </p>
    </section>
  );
}

const OTHER_INTEGRATIONS = [
  { name: "Payment provider", status: "Not connected" },
  { name: "Email notifications", status: "Not connected" },
  { name: "Webhooks", status: "Not configured" },
];

function IntegrationRow({ name, status }: { name: string; status: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <span className="font-medium text-slate-700">{name}</span>
      <span className="text-slate-500">{status}</span>
    </div>
  );
}
