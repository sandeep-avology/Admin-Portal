"use client";

import Link from "next/link";
import { useCallback } from "react";
import { useParams } from "next/navigation";
import ApiState from "../../../components/ApiState";
import { useDummyData } from "../../../hooks/useDummyData";
import { getUser } from "../../../services/dummyjson.service";

export default function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);
  const loadUser = useCallback(() => getUser(userId), [userId]);
  const { data, error, loading } = useDummyData(loadUser);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <Link
        className="text-sm font-medium text-teal-700 hover:text-teal-900 hover:underline"
        href="/dashboard/users"
      >
        ← Back to users
      </Link>

      <ApiState error={error} loading={loading} />

      {data && (
        <>
          <header>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              User details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Demo account information from DummyJSON.
            </p>
          </header>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40 sm:p-7">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-lg font-semibold text-teal-800">
                {data.firstName.slice(0, 1)}
                {data.lastName.slice(0, 1)}
              </span>
              <div>
                <h3 className="text-xl font-semibold text-slate-900">
                  {data.firstName} {data.lastName}
                </h3>
                <p className="text-sm text-slate-500">@{data.username}</p>
              </div>
            </div>

            <dl className="grid gap-x-8 gap-y-5 pt-6 sm:grid-cols-2">
              <DetailField label="User ID" value={String(data.id)} />
              <DetailField label="Email" value={data.email} />
              <DetailField label="Phone" value={data.phone} />
              <DetailField label="Age" value={String(data.age)} />
              <DetailField
                label="Gender"
                value={data.gender.charAt(0).toUpperCase() + data.gender.slice(1)}
              />
              <DetailField label="Username" value={`@${data.username}`} />
            </dl>
          </section>
        </>
      )}
    </section>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm font-medium text-slate-900">
        {value}
      </dd>
    </div>
  );
}
