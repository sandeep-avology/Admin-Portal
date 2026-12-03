"use client";

import { useState } from "react";

type DemoNotification = {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
};

const initialNotifications: DemoNotification[] = [
  {
    id: 1,
    title: "New demo order received",
    message: "A new cart has been added to the sample order feed.",
    time: "Today",
    read: false,
  },
  {
    id: 2,
    title: "Product inventory reminder",
    message: "Review stock levels in the Products section.",
    time: "Yesterday",
    read: false,
  },
  {
    id: 3,
    title: "Welcome to Admin Portal",
    message: "Your demo workspace is ready to explore.",
    time: "Earlier",
    read: true,
  },
];

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  function markAllRead() {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true })),
    );
  }

  function markRead(id: number) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep up with important workspace updates.
          </p>
        </div>
        <button
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          disabled={unreadCount === 0}
          onClick={markAllRead}
          type="button"
        >
          Mark all as read
        </button>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 className="font-semibold text-slate-900">Recent notifications</h3>
          <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800">
            {unreadCount} unread
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {notifications.map((notification) => (
            <article
              className={`flex items-start justify-between gap-4 p-5 ${
                notification.read ? "" : "bg-teal-50/40"
              }`}
              key={notification.id}
            >
              <div className="flex gap-3">
                <span
                  aria-hidden="true"
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                    notification.read ? "bg-slate-300" : "bg-teal-700"
                  }`}
                />
                <div>
                  <h4 className="font-medium text-slate-900">
                    {notification.title}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    {notification.message}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    {notification.time}
                  </p>
                </div>
              </div>
              {!notification.read && (
                <button
                  className="shrink-0 text-sm font-medium text-teal-700 hover:text-teal-900 hover:underline"
                  onClick={() => markRead(notification.id)}
                  type="button"
                >
                  Mark read
                </button>
              )}
            </article>
          ))}
        </div>
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          These notifications are examples and are stored only in this page session.
        </p>
      </section>
    </section>
  );
}
