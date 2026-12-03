"use client";

import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import { getCategories } from "../../services/dummyjson.service";

export default function CategoriesPage() {
  const { data, error, loading } = useDummyData(getCategories);

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h2>
        <p className="mt-1 text-sm text-slate-500">Browse product categories in your catalog.</p>
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((category) => (
            <li
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 transition-shadow hover:shadow-md"
              key={category.slug}
            >
              <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-800">
                {category.name.slice(0, 1).toUpperCase()}
              </span>
              <h3 className="font-semibold text-slate-900">{category.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{category.slug}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
