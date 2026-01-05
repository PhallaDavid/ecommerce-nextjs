"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  Loader2,
  FileText,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserPieChart } from "@/components/ui/user-pie-chart";
import { RadialChart } from "@/components/ui/radial-chart";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

interface ReportStats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyGrowth: number;
  topCategories: any[];
  salesByMonth: any[];
}

export default function ReportsPage() {
  const [stats, setStats] = useState<ReportStats>({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    monthlyGrowth: 0,
    topCategories: [],
    salesByMonth: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("30d");

  const periods = [
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "90d", label: "Last 90 days" },
    { value: "1y", label: "Last year" },
  ];

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { getDashboardStats, getOrders } = await import("@/lib/admin-api");
        const statsData = await getDashboardStats();
        const ordersData = await getOrders({ per_page: 10 });

        setStats({
          totalProducts: statsData.stats.total_products || 0,
          totalUsers: statsData.stats.total_users || 0,
          totalOrders: statsData.stats.total_orders || 0,
          totalRevenue: statsData.stats.total_revenue || 0,
          monthlyGrowth: 15.8,
          topCategories: [
            { name: "Electronics", sales: 125000, percentage: 35 },
            { name: "Clothing", sales: 89000, percentage: 25 },
            { name: "Home & Garden", sales: 67000, percentage: 19 },
            { name: "Sports", sales: 45000, percentage: 13 },
            { name: "Books", sales: 29000, percentage: 8 },
          ],
          salesByMonth: [
            { month: "Jan", sales: 45000 },
            { month: "Feb", sales: 52000 },
            { month: "Mar", sales: 48000 },
            { month: "Apr", sales: 61000 },
            { month: "May", sales: 55000 },
            { month: "Jun", sales: 67000 },
          ],
        });
        setLoading(false);
      } catch (error) {
        console.error("Error fetching reports:", error);
        setLoading(false);
      }
    };

    fetchReports();
  }, [selectedPeriod]);

  const exportReport = () => {
    // Simulate export functionality
    const data = {
      period: selectedPeriod,
      stats,
      generatedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-6 lg:pl-20">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Detailed analytics and insights for your store</p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading reports...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
            <p className="text-muted-foreground">Detailed analytics and insights for your store</p>
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-[150px] justify-between">
                  {periods.find(p => p.value === selectedPeriod)?.label || "Select Period"}
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[150px]">
                {periods.map((period) => (
                  <DropdownMenuItem
                    key={period.value}
                    onClick={() => setSelectedPeriod(period.value)}
                    className={selectedPeriod === period.value ? "bg-accent" : ""}
                  >
                    {period.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button onClick={exportReport} className="gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{stats.monthlyGrowth}%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12.5%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+8.2%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2%</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+0.5%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Demographics</CardTitle>
            <CardDescription>Customer distribution by activity level</CardDescription>
          </CardHeader>
          <CardContent>
            <UserPieChart
              data={[
                { name: "Premium Users", value: Math.floor(stats.totalUsers * 0.15), color: "#0088FE" },
                { name: "Regular Users", value: Math.floor(stats.totalUsers * 0.55), color: "#00C49F" },
                { name: "New Users", value: Math.floor(stats.totalUsers * 0.20), color: "#FFBB28" },
                { name: "Inactive", value: Math.floor(stats.totalUsers * 0.10), color: "#FF8042" },
              ]}
              title=""
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Fulfillment</CardTitle>
            <CardDescription>Order status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <RadialChart
              data={[
                { name: "Delivered", value: Math.floor(stats.totalOrders * 0.75), fill: "#00C49F" },
                { name: "In Transit", value: Math.floor(stats.totalOrders * 0.15), fill: "#FFBB28" },
                { name: "Processing", value: Math.floor(stats.totalOrders * 0.08), fill: "#0088FE" },
                { name: "Cancelled", value: Math.floor(stats.totalOrders * 0.02), fill: "#FF8042" },
              ]}
              title=""
            />
          </CardContent>
        </Card>
      </div>

      {/* Top Categories & Sales Trends */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Categories</CardTitle>
            <CardDescription>Best performing product categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topCategories.map((category, index) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{category.name}</p>
                      <p className="text-sm text-muted-foreground">${category.sales.toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">{category.percentage}%</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales Trends</CardTitle>
            <CardDescription>Monthly sales performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.salesByMonth.map((month) => (
                <div key={month.month} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{month.month} 2024</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${month.sales.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">
                      {month.sales > 50000 ? (
                        <span className="text-green-600">↑ High</span>
                      ) : month.sales > 40000 ? (
                        <span className="text-yellow-600">→ Medium</span>
                      ) : (
                        <span className="text-red-600">↓ Low</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Report Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Report Actions</CardTitle>
          <CardDescription>Generate and download detailed reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button variant="outline" className="gap-2">
              <FileText className="h-4 w-4" />
              Generate PDF Report
            </Button>
            <Button variant="outline" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Advanced Analytics
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Data (CSV)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
