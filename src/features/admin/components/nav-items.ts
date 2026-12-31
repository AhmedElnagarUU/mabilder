import type { IconName } from "@/shared/ui/icon";
import type { NavCounts } from "../types";

export type AdminNavId = "home" | "stores" | "users" | "payments" | "messages" | "settings" | "more";

export type AdminNavItem = { id: AdminNavId; href: string; label: string; icon: IconName; count?: keyof NavCounts };

export const mainItems: AdminNavItem[] = [
  { id: "home", href: "/admin", label: "Home", icon: "home" },
  { id: "stores", href: "/admin/stores", label: "Stores", icon: "store" },
  { id: "users", href: "/admin/users", label: "Users", icon: "users" },
  { id: "payments", href: "/admin/payments", label: "Payments", icon: "card", count: "payments" },
];

// On phones these are behind More.
export const moreItems: AdminNavItem[] = [
  { id: "messages", href: "/admin/feedback", label: "Messages", icon: "message", count: "messages" },
  { id: "settings", href: "/admin/settings", label: "Settings", icon: "sliders" },
];
