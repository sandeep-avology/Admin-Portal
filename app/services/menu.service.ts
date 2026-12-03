import type { MenuItem } from "../interfaces/menu.interface";

const menuItems: MenuItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Users", href: "/dashboard/users" },
  { label: "Orders", href: "/dashboard/orders" },
  { label: "Products", href: "/dashboard/products" },
  { label: "Customers", href: "/dashboard/customers" },
  { label: "Reports", href: "/dashboard/reports" },
  { label: "Support tickets", href: "/dashboard/tickets" },
  { label: "Notifications", href: "/dashboard/notifications" },
  { label: "Audit log", href: "/dashboard/audit-log" },
  { label: "Integrations & API", href: "/dashboard/integrations" },
  { label: "Billing", href: "/dashboard/billing" },
  { label: "Categories", href: "/dashboard/categories" },
  { label: "My account", href: "/dashboard/profile" },
];

export function getMenuItems(): MenuItem[] {
  return menuItems;
}
