"use client";

import { useState } from "react";

const demoEvents = [
  {
    id: "EVT-0081",
    actor: "Admin user",
    action: "Updated profile details",
    target: "Account profile",
    time: "Today, 10:42 AM",
  },
  {
    id: "EVT-0080",
    actor: "Admin user",
    action: "Viewed order list",
    target: "Orders",
    time: "Today, 10:18 AM",
  },
  {
    id: "EVT-0079",
    actor: "Admin user",
    action: "Opened product catalog",
    target: "Products",
    time: "Yesterday, 4:35 PM",
  },
  {
    id: "EVT-0078",
    actor: "System",
    action: "Loaded demo dashboard",
    target: "Dashboard",
    time: "Yesterday, 4:30 PM",
  },
];

export default function AuditLogPage() {
  const [search, setSearch] = useState("");
  const events = demoEvents.filter((event) =>
    `${event.id} ${event.actor} ${event.action} ${event.target}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Audit log
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review example activity entries for this workspace.
          </p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Sample entries
        </span>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <label className="block max-w-md">
            <span className="sr-only">Search audit log</span>
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm placeholder:text-slate-400"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search activity"
              type="search"
              value={search}
            />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Activity</th>
                <th className="px-5 py-3 font-semibold">Actor</th>
                <th className="px-5 py-3 font-semibold">Target</th>
                <th className="px-5 py-3 font-semibold">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr className="hover:bg-slate-50/70" key={event.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{event.action}</p>
                    <p className="mt-1 text-xs text-slate-500">{event.id}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{event.actor}</td>
                  <td className="px-5 py-4 text-slate-600">{event.target}</td>
                  <td className="px-5 py-4 text-slate-500">{event.time}</td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td className="px-5 py-10 text-center text-slate-500" colSpan={4}>
                    No activity matches your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          This demo does not record real user activity or provide a security audit trail.
        </p>
      </section>
    </section>
  );
}
