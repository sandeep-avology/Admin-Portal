"use client";

import { useState } from "react";
import PageHeader from "../../components/PageHeader";
import SearchField from "../../components/SearchField";
import { matchesSearch } from "../../utils/search";

type TicketStatus = "Open" | "In progress" | "Resolved";
type Ticket = {
  id: string;
  subject: string;
  customer: string;
  priority: "High" | "Normal" | "Low";
  status: TicketStatus;
  updated: string;
};

const initialTickets: Ticket[] = [
  {
    id: "TKT-2048",
    subject: "Order delivery question",
    customer: "Avery Johnson",
    priority: "Normal",
    status: "Open",
    updated: "Today",
  },
  {
    id: "TKT-2047",
    subject: "Unable to update account email",
    customer: "Morgan Lee",
    priority: "High",
    status: "In progress",
    updated: "Yesterday",
  },
  {
    id: "TKT-2046",
    subject: "Request for product information",
    customer: "Taylor Chen",
    priority: "Low",
    status: "Resolved",
    updated: "2 days ago",
  },
];

const ticketFilters = ["All", "Open", "In progress", "Resolved"] as const;
type TicketFilter = (typeof ticketFilters)[number];

const PRIORITY_CLASSES = {
  High: "bg-red-50 text-red-700",
  Normal: "bg-amber-50 text-amber-800",
  Low: "bg-slate-100 text-slate-600",
};

const STATUS_CLASSES: Record<TicketStatus, string> = {
  Open: "bg-orange-50 text-orange-700",
  "In progress": "bg-blue-50 text-blue-700",
  Resolved: "bg-green-50 text-green-700",
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState(initialTickets);
  const [filter, setFilter] = useState<TicketFilter>("All");
  const [search, setSearch] = useState("");

  const visibleTickets = tickets.filter((ticket) => {
    const matchesStatus = filter === "All" || ticket.status === filter;
    return (
      matchesSearch(search, ticket.id, ticket.subject, ticket.customer) &&
      matchesStatus
    );
  });

  function resolveTicket(ticketId: string) {
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === ticketId ? { ...ticket, status: "Resolved" } : ticket,
      ),
    );
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Support tickets"
        description="Review and update sample support requests."
        action={
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            Demo data
          </span>
        }
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:p-5">
          <SearchField
            className="max-w-md"
            label="Search tickets"
            onChange={setSearch}
            placeholder="Search by ticket, customer, or subject"
            value={search}
          />
          <div className="flex flex-wrap gap-2">
            {ticketFilters.map((ticketFilter) => (
              <button
                aria-pressed={filter === ticketFilter}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  filter === ticketFilter
                    ? "bg-teal-100 text-teal-800"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
                key={ticketFilter}
                onClick={() => setFilter(ticketFilter)}
                type="button"
              >
                {ticketFilter}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {visibleTickets.map((ticket) => (
            <article
              className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
              key={ticket.id}
            >
              <div className="min-w-[220px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900">
                    {ticket.subject}
                  </h3>
                  <span className="text-xs text-slate-500">{ticket.id}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {ticket.customer} · Updated {ticket.updated}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${PRIORITY_CLASSES[ticket.priority]}`}
                >
                  {ticket.priority}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_CLASSES[ticket.status]}`}
                >
                  {ticket.status}
                </span>
                {ticket.status !== "Resolved" && (
                  <button
                    className="text-sm font-medium text-teal-700 hover:text-teal-900 hover:underline"
                    onClick={() => resolveTicket(ticket.id)}
                    type="button"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </article>
          ))}
          {visibleTickets.length === 0 && (
            <p className="p-8 text-center text-sm text-slate-500">
              No tickets match this view.
            </p>
          )}
        </div>
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Ticket examples are local demo data and are not sent to a support system.
        </p>
      </section>
    </section>
  );
}
