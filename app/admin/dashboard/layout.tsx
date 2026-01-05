"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Settings,
  LogOut,
  BarChart3,
  Moon,
  Sun,
  Bell,
  Image,
  Languages,
  Menu,
  Tags,
  X,
  Shield,
  Key,
  UserCog,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { useTheme } from "next-themes";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { SidebarLogo } from "@/components/admin/sidebar-logo";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

const menuItems = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    href: "/admin/dashboard",
  },
  {
    title: "Products",
    icon: Package,
    href: "/admin/dashboard/products",
  },
  {
    title: "Categories",
    icon: Tags,
    href: "/admin/dashboard/categories",
  },
  {
    title: "Banners",
    icon: Image,
    href: "/admin/dashboard/banners",
  },
  {
    title: "Orders",
    icon: ShoppingCart,
    href: "/admin/dashboard/orders",
  },
  {
    title: "Reports",
    icon: BarChart3,
    href: "/admin/dashboard/reports",
  },
  {
    title: "Settings",
    icon: Settings,
    href: "/admin/dashboard/settings",
    children: [
      {
        title: "Users",
        icon: UserCog,
        href: "/admin/dashboard/rbac/users",
      },
      {
        title: "Roles",
        icon: Shield,
        href: "/admin/dashboard/rbac/roles",
      },
      {
        title: "Permissions",
        icon: Key,
        href: "/admin/dashboard/rbac/permissions",
      },
    ],
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [language, setLanguage] = React.useState("en");
  const [adminUser, setAdminUser] = React.useState<any>(null);
  const [expandedMenus, setExpandedMenus] = React.useState<Set<string>>(
    new Set(
      pathname.startsWith("/admin/dashboard/rbac") ||
        pathname.startsWith("/admin/dashboard/settings")
        ? ["/admin/dashboard/settings"]
        : []
    )
  );

  useEffect(() => {
    setMounted(true);
    // Check if user is authenticated as admin
    const token = localStorage.getItem("adminToken");
    const user = localStorage.getItem("adminUser");
    const isAdmin = localStorage.getItem("isAdmin");

    if (!token || !user || isAdmin !== "true") {
      toast.error("Please login as admin");
      router.push("/admin/login");
      return;
    }

    try {
      setAdminUser(JSON.parse(user));
    } catch (e) {
      router.push("/admin/login");
    }
  }, [router]);

  // Auto-expand Settings menu if on a child route
  useEffect(() => {
    if (
      pathname.startsWith("/admin/dashboard/rbac") ||
      pathname.startsWith("/admin/dashboard/settings")
    ) {
      setExpandedMenus((prev) => {
        const newSet = new Set(prev);
        newSet.add("/admin/dashboard/settings");
        return newSet;
      });
    }
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    localStorage.removeItem("isAdmin");
    toast.success("Logged out successfully");
    router.push("/admin/login");
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!adminUser) {
    return null; // Or a loading spinner
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full overflow-hidden">
        <Sidebar
          collapsible="icon"
          variant="sidebar"
          className="border-r shrink-0 [&[data-collapsible=icon]]:w-10"
        >
          <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
            <SidebarLogo />
          </SidebarHeader>
          <SidebarContent className="px-2">
            <SidebarGroup>
              {/* <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden px-2 py-1.5 text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">
                Navigation
              </SidebarGroupLabel> */}
              <SidebarGroupContent>
                <SidebarMenu className="space-y-0.5">
                  {menuItems.map((item) => {
                    if (item.children) {
                      const isExpanded = expandedMenus.has(item.href);
                      const hasActiveChild = item.children.some(
                        (child) => pathname === child.href
                      );
                      
                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            isActive={pathname.startsWith(item.href) || hasActiveChild}
                            tooltip={item.title}
                            size="default"
                            className="w-full justify-start gap-3 px-3 py-2.5"
                            onClick={() => {
                              setExpandedMenus((prev) => {
                                const newSet = new Set(prev);
                                if (newSet.has(item.href)) {
                                  newSet.delete(item.href);
                                } else {
                                  newSet.add(item.href);
                                }
                                return newSet;
                              });
                            }}
                          >
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span className="truncate font-medium flex-1">
                              {item.title}
                            </span>
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 shrink-0" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0" />
                            )}
                          </SidebarMenuButton>
                          {isExpanded && (
                            <div className="ml-4 mt-1 space-y-0.5">
                              {item.children.map((child) => (
                                <SidebarMenuButton
                                  key={child.href}
                                  asChild
                                  isActive={pathname === child.href}
                                  tooltip={child.title}
                                  size="sm"
                                  className="w-full justify-start gap-2 px-2 py-1.5 text-sm"
                                >
                                  <Link href={child.href}>
                                    <child.icon className="h-3 w-3 shrink-0" />
                                    <span className="truncate">{child.title}</span>
                                  </Link>
                                </SidebarMenuButton>
                              ))}
                            </div>
                          )}
                        </SidebarMenuItem>
                      );
                    }
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={pathname === item.href}
                          tooltip={item.title}
                          size="default"
                          className="w-full justify-start gap-3 px-3 py-2.5"
                        >
                          <Link href={item.href}>
                            <item.icon className="h-4 w-4 shrink-0" />
                            <span className="truncate font-medium">
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="border-t border-sidebar-border p-3">
            <div className="flex items-center gap-3 px-2">
              <Avatar className="h-8 w-8 shrink-0 border-2 border-sidebar-border ring-2 ring-sidebar-ring/20">
                <AvatarImage src={adminUser.avatar} />
                <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground font-semibold text-xs">
                  {getUserInitials(adminUser.name || adminUser.email)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-1 flex-col min-w-0 group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-semibold truncate text-sidebar-foreground">
                  {adminUser.name || "Admin"}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {adminUser.email}
                </span>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="flex-1 min-w-0 overflow-hidden">
          <header className="flex h-16 items-center gap-4 border-b bg-background px-6 sticky top-0 z-10 backdrop-blur supports-[backdrop-filter]:bg-background/95">
            {/* Sidebar Toggle Button - Always Visible */}
            <SidebarTrigger
              className="hover:bg-accent h-9 w-9 shrink-0 border border-border/50"
              title="Toggle Sidebar"
            />
            <Separator orientation="vertical" className="h-6" />

            {/* Logo and Dashboard Name */}
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80 shrink-0 shadow-sm">
                <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-lg font-semibold text-foreground leading-none">
                  {/* {menuItems.find((item) => item.href === pathname)?.title ||
                    "Dashboard"} */}
                    R4kie Store
                </h2>
                <span className="text-xs text-muted-foreground">
                  {`Welcome back, ${adminUser.name || "unknown user"}!`}
                </span>
              </div>
            </div>

            <div className="flex-1" />

            {/* Right side controls */}
            <div className="flex items-center gap-2">
              {/* Dark Mode Toggle */}
              {mounted && (
                <div className="flex items-center gap-2 px-2">
                  <Sun className="h-4 w-4 text-muted-foreground" />
                  <Switch
                    checked={theme === "dark"}
                    onCheckedChange={(checked) =>
                      setTheme(checked ? "dark" : "light")
                    }
                  />
                  <Moon className="h-4 w-4 text-muted-foreground" />
                </div>
              )}

              <Separator orientation="vertical" className="h-6" />

              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Languages className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setLanguage("en")}>
                    English
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage("kh")}>
                    ខ្មែរ (Khmer)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                <Bell className="h-4 w-4" />
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  3
                </Badge>
              </Button>

              {/* User Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-9 w-9 rounded-full"
                  >
                    <Avatar className="h-9 w-9 border-2 border-border">
                      <AvatarImage
                        src={adminUser.avatar}
                        alt={adminUser.name || "Admin"}
                      />
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {getUserInitials(adminUser.name || adminUser.email)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {adminUser.name || "Admin"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {adminUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => router.push("/admin/dashboard/settings")}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <div className="flex-1 p-6 overflow-auto min-w-0 max-w-full bg-background">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
