"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";

export function SidebarLogo() {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Link
      href="/admin/dashboard"
      className={cn(
        "flex items-center gap-3 rounded-lg transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center",
        "group-data-[collapsible=icon]:px-2 px-2 py-2.5"
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shrink-0 shadow-md ring-2 ring-primary/20">
        <ShoppingBag className="h-5 w-5 text-primary-foreground" />
      </div>
      <div className="flex flex-col min-w-0 group-data-[collapsible=icon]:hidden">
        <span className="text-base font-bold tracking-tight text-sidebar-foreground truncate">
          Ecommerce
        </span>
        <span className="text-xs text-muted-foreground truncate">
          Admin Dashboard
        </span>
      </div>
    </Link>
  );
}
