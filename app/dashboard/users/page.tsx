"use client";

import Link from "next/link";
import { useState } from "react";
import ApiState from "../../components/ApiState";
import { useDummyData } from "../../hooks/useDummyData";
import { getUsers } from "../../services/dummyjson.service";

export default function UsersPage() {
  const { data, error, loading } = useDummyData(getUsers);
  const [search, setSearch] = useState("");

  const users = data?.users.filter((user) =>
    `${user.firstName} ${user.lastName} ${user.username} ${user.email}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Users
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Browse and view user accounts from the demo directory.
          </p>
        </div>
        {data && (
          <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
            {data.total.toLocaleString()} accounts
          </span>
        )}
      </header>

      <ApiState error={error} loading={loading} />

      {data && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
          <div className="border-b border-slate-200 p-4 sm:p-5">
            <label className="block max-w-md">
              <span className="sr-only">Search users</span>
              <input
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Filter by name, username, or email"
                type="search"
                value={search}
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Username</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users?.map((user) => (
                  <tr
                    className="transition-colors hover:bg-slate-50/70"
                    key={user.id}
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      @{user.username}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{user.email}</td>
                    <td className="px-5 py-3.5 text-slate-600">{user.phone}</td>
                    <td className="px-5 py-3.5">
                      <Link
                        className="font-medium text-teal-700 hover:text-teal-900 hover:underline"
                        href={`/dashboard/users/${user.id}`}
                      >
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
                {users?.length === 0 && (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-slate-500"
                      colSpan={5}
                    >
                      No users match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            Showing {users?.length ?? 0} of {data.total} demo accounts
          </p>
        </section>
      )}
    </section>
  );
}
