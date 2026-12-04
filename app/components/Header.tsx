import type { AuthUser } from "../interfaces/auth.interface";

export default function Header({ user }: { user: AuthUser }) {
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-semibold text-slate-900">Admin workspace</p>
        <p className="text-xs text-slate-500">- Run Your Store from One Central Hub..</p>
      </div>
      <span
        aria-label={`${user.name} account`}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white"
        title={user.name}
      >
        {initials}
      </span>
    </header>
  );
}
