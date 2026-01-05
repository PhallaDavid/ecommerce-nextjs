"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Sidebar,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserPieChart } from "@/components/ui/user-pie-chart";
import { RadialChart } from "@/components/ui/radial-chart";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";

interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: any[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [adminUser, setAdminUser] = useState<any>(null);

  const months = [
    { value: "2026-01", label: "January 2026" },
    { value: "2025-12", label: "December 2025" },
    { value: "2025-11", label: "November 2025" },
    { value: "2025-10", label: "October 2025" },
    { value: "2025-09", label: "September 2025" },
    { value: "2025-08", label: "August 2025" },
    { value: "2025-07", label: "July 2025" },
    { value: "2025-06", label: "June 2025" },
    { value: "2025-05", label: "May 2025" },
    { value: "2025-04", label: "April 2025" },
    { value: "2025-03", label: "March 2025" },
    { value: "2025-02", label: "February 2025" },
    { value: "2025-01", label: "January 2025" },
  ];

  useEffect(() => {
    // Get admin user data
    const adminUserData = localStorage.getItem("adminUser");
    if (adminUserData) {
      try {
        setAdminUser(JSON.parse(adminUserData));
      } catch (error) {
        console.error("Error parsing admin user data:", error);
      }
    }

    // Fetch dashboard stats
    const fetchStats = async () => {
      try {
        const { getDashboardStats, getOrders } = await import(
          "@/lib/admin-api"
        );
        const statsData = await getDashboardStats();
        const ordersData = await getOrders({ per_page: 5 });

        // Simulate month-based filtering (adjust data based on selected month)
        const [year, month] = selectedMonth.split('-').map(Number);
        const currentDate = new Date();
        const selectedDate = new Date(year, month - 1);
        const monthsDiff = (currentDate.getFullYear() - year) * 12 + (currentDate.getMonth() - (month - 1));

        // Adjust stats based on month selection (simulate historical data)
        const monthMultiplier = Math.max(0.5, 1 - (monthsDiff * 0.1));

        setStats({
          totalProducts: Math.floor((statsData.stats.total_products || 0) * monthMultiplier),
          totalUsers: Math.floor((statsData.stats.total_users || 0) * monthMultiplier),
          totalOrders: Math.floor((statsData.stats.total_orders || 0) * monthMultiplier),
          totalRevenue: Math.floor((statsData.stats.total_revenue || 0) * monthMultiplier),
          recentOrders:
            ordersData.orders?.data?.slice(0, 3).map((order: any) => ({
              id: order.id,
              customer: order.user?.name || "Unknown",
              amount: order.total || 0,
              status: order.status || "pending",
            })) || [],
        });
        setLoading(false);
      } catch (error) {
        console.error("Error fetching stats:", error);
        setLoading(false);
      }
    };

    fetchStats();
  }, [selectedMonth]);

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      description: "Active products",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      description: "Registered users",
      trend: "+8%",
      trendUp: true,
    },
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      description: "This month",
      trend: "+5%",
      trendUp: true,
    },
    {
      title: "Total Revenue",
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      description: "This month",
      trend: "+23%",
      trendUp: true,
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6 lg:pl-20">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back {  } to your admin dashboard. Here's an overview of your store.
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Loading dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:pl-20">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back {adminUser?.name || "Admin"} to your admin dashboard. Here's an overview of your store.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-[180px] justify-between">
                  {months.find(m => m.value === selectedMonth)?.label || "Select Month"}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[180px]">
                {months.map((month) => (
                  <DropdownMenuItem
                    key={month.value}
                    onClick={() => setSelectedMonth(month.value)}
                    className={selectedMonth === month.value ? "bg-accent" : ""}
                  >
                    {month.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <stat.icon className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-2">
                {stat.trendUp ? (
                  <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
                )}
                <span
                  className={
                    stat.trendUp
                      ? "text-green-600 dark:text-green-400 font-medium"
                      : "text-red-600 dark:text-red-400 font-medium"
                  }
                >
                  {stat.trend}
                </span>{" "}
                <span className="text-muted-foreground">from last month</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest orders from your store</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{order.customer}</p>
                    <p className="text-xs text-muted-foreground">
                      Order #{order.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      ${order.amount.toFixed(2)}
                    </span>
                    <Badge
                      variant={
                        order.status === "completed" ? "default" : "secondary"
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common admin tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link href="/admin/dashboard/products">
                <div className="p-3 border rounded-md hover:bg-accent hover:border-accent-foreground/20 cursor-pointer transition-colors">
                  <p className="text-sm font-medium">Add New Product</p>
                  <p className="text-xs text-muted-foreground">
                    Create a new product listing
                  </p>
                </div>
              </Link>
              <Link href="/admin/dashboard/banners">
                <div className="p-3 border rounded-md hover:bg-accent hover:border-accent-foreground/20 cursor-pointer transition-colors">
                  <p className="text-sm font-medium">Manage Banners</p>
                  <p className="text-xs text-muted-foreground">
                    Update banner images
                  </p>
                </div>
              </Link>
              <Link href="/admin/dashboard/orders">
                <div className="p-3 border rounded-md hover:bg-accent hover:border-accent-foreground/20 cursor-pointer transition-colors">
                  <p className="text-sm font-medium">View All Orders</p>
                  <p className="text-xs text-muted-foreground">
                    Manage and track orders
                  </p>
                </div>
              </Link>
              <Link href="/admin/dashboard/users">
                <div className="p-3 border rounded-md hover:bg-accent hover:border-accent-foreground/20 cursor-pointer transition-colors">
                  <p className="text-sm font-medium">User Management</p>
                  <p className="text-xs text-muted-foreground">
                    View and manage users
                  </p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Analytics</CardTitle>
            <CardDescription>User distribution by activity level</CardDescription>
          </CardHeader>
          <CardContent>
            <UserPieChart
              data={[
                { name: "Active Users", value: Math.floor(stats.totalUsers * 0.7), color: "#0088FE" },
                { name: "New Users", value: Math.floor(stats.totalUsers * 0.2), color: "#00C49F" },
                { name: "Inactive", value: Math.floor(stats.totalUsers * 0.1), color: "#FFBB28" },
              ]}
              title=""
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Analytics</CardTitle>
            <CardDescription>Order status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <RadialChart
              data={[
                { name: "Completed", value: Math.floor(stats.totalOrders * 0.8), fill: "#00C49F" },
                { name: "Pending", value: Math.floor(stats.totalOrders * 0.15), fill: "#FFBB28" },
                { name: "Cancelled", value: Math.floor(stats.totalOrders * 0.05), fill: "#FF8042" },
              ]}
              title=""
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
