"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { AuthUser } from "../interfaces/auth.interface";
import { getMenuItems } from "../services/menu.service";
import { logoutUser } from "../services/auth.service";

export default function Sidebar({ user }: { user: AuthUser }) {
    const router = useRouter();
    const pathname = usePathname();
    const menuItems = getMenuItems();
    const [logoutError, setLogoutError] = useState<string | null>(null);

    function handleLogout() {
        try {
            logoutUser();
            router.replace("/login");
            router.refresh();
        } catch (error) {
            setLogoutError(
                error instanceof Error ? error.message : "Unable to log out.",
            );
        }
    }

    return (
        <aside className="w-full shrink-0 border-b border-slate-200 bg-white px-4 py-4 text-slate-700 md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-60 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:px-4 md:py-6">
            <Link
                className="mb-5 flex items-center gap-3 px-2 md:mb-8"
                href="/dashboard"
            >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white">
                    A
                </span>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                    Admin Portal
                </span>
            </Link>
            <nav aria-label="Main navigation" className="min-w-0">
                <ul className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
                    {menuItems.map((item) => {
                        const active =
                            pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);
                        return (
                            <li className="shrink-0 md:shrink" key={item.href}>
                                <Link
                                    aria-current={active ? "page" : undefined}
                                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                        active
                                            ? "bg-teal-50 text-teal-800"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    }`}
                                    href={item.href}
                                >
                                    {item.label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 md:mt-auto md:block">
                <div className="flex min-w-0 items-center gap-3 md:mb-4">
                    <Image
                        alt={`${user.name}'s profile`}
                        className="h-10 w-10 shrink-0 rounded-full object-cover"
                        height={40}
                        src={user.avatar}
                        width={40}
                    />
                    <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-slate-900">{user.name}</h3>
                        <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                </div>
                <div>
                    {logoutError && (
                        <p className="mb-3 text-sm text-red-700" role="alert">
                            {logoutError}
                        </p>
                    )}
                    <button
                        className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        onClick={handleLogout}
                        type="button"
                    >
                        Sign out
                    </button>
                </div>
            </div>
        </aside>
    );
}
