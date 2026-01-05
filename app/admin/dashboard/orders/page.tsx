"use client";

import { useEffect, useState } from "react";
import {
  Package,
  Search,
  Filter,
  Eye,
  Edit,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  MoreHorizontal,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { getOrders, updateOrderStatus } from "@/lib/admin-api";

interface Order {
  id: number;
  user?: { name: string; email: string };
  total: number;
  status: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  items?: any[];
}

const orderStatuses = [
  { value: "pending", label: "Pending", color: "secondary", icon: Clock },
  {
    value: "processing",
    label: "Processing",
    color: "default",
    icon: RefreshCw,
  },
  { value: "shipped", label: "Shipped", color: "outline", icon: Truck },
  {
    value: "delivered",
    label: "Delivered",
    color: "default",
    icon: CheckCircle,
  },
  {
    value: "cancelled",
    label: "Cancelled",
    color: "destructive",
    icon: XCircle,
  },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getOrders({
        per_page: 50,
      });

      let filteredOrders = response.orders?.data || [];

      // Apply search filter
      if (search) {
        filteredOrders = filteredOrders.filter(
          (order: Order) =>
            order.id.toString().includes(search) ||
            order.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
            order.user?.email?.toLowerCase().includes(search.toLowerCase())
        );
      }

      // Apply status filter
      if (statusFilter !== "all") {
        filteredOrders = filteredOrders.filter(
          (order: Order) => order.status === statusFilter
        );
      }

      setOrders(filteredOrders);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
    } catch (error: any) {
      toast.error(error.message || "Failed to update order status");
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsOrderDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = orderStatuses.find((s) => s.value === status);
    return (
      <Badge variant={(statusConfig?.color as any) || "secondary"}>
        {statusConfig?.label || status}
      </Badge>
    );
  };

  const getStatusCounts = () => {
    const counts = { all: orders.length };
    orderStatuses.forEach((status) => {
      counts[status.value as keyof typeof counts] = orders.filter(
        (order) => order.status === status.value
      ).length;
    });
    return counts;
  };

  const statusCounts = getStatusCounts();

  if (loading && orders.length === 0) {
    return (
      <div className="space-y-6 lg:pl-20">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track customer orders
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:pl-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground">
          Manage and track customer orders
        </p>
      </div>

      {/* Status Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setStatusFilter("all")}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">All Orders</span>
            </div>
            <div className="text-2xl font-bold mt-2">{statusCounts.all}</div>
          </CardContent>
        </Card>
        {orderStatuses.map((status) => (
          <Card
            key={status.value}
            className="cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => setStatusFilter(status.value)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <status.icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{status.label}</span>
              </div>
              <div className="text-2xl font-bold mt-2">
                {statusCounts[status.value as keyof typeof statusCounts] || 0}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Order Management</CardTitle>
              <CardDescription>
                View and manage all customer orders
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search orders by ID, customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-[180px] px-3 py-2 border border-input bg-background rounded-md text-sm"
              aria-label="Filter orders by status"
            >
              <option value="all">All Statuses</option>
              {orderStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Updating orders...
                </p>
              </div>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">No orders found</div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">#{order.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {order.user?.name || "N/A"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {order.user?.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      ${order.total?.toFixed(2) || "0.00"}
                    </TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          order.payment_status === "paid"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {order.payment_status || "pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewOrder(order)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {orderStatuses.map((status) => (
                              <DropdownMenuItem
                                key={status.value}
                                onClick={() =>
                                  handleStatusUpdate(order.id, status.value)
                                }
                                disabled={order.status === status.value}
                              >
                                <status.icon className="mr-2 h-4 w-4" />
                                Mark as {status.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details #{selectedOrder?.id}</DialogTitle>
            <DialogDescription>
              View complete order information and status history
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-2">Customer Information</h4>
                  <p className="text-sm">
                    <strong>Name:</strong> {selectedOrder.user?.name}
                  </p>
                  <p className="text-sm">
                    <strong>Email:</strong> {selectedOrder.user?.email}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Order Information</h4>
                  <p className="text-sm">
                    <strong>Total:</strong> ${selectedOrder.total?.toFixed(2)}
                  </p>
                  <p className="text-sm">
                    <strong>Status:</strong>{" "}
                    {getStatusBadge(selectedOrder.status)}
                  </p>
                  <p className="text-sm">
                    <strong>Payment:</strong> {selectedOrder.payment_status}
                  </p>
                  <p className="text-sm">
                    <strong>Date:</strong>{" "}
                    {new Date(selectedOrder.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Status Timeline */}
              <div>
                <h4 className="font-medium mb-4">Order Status Timeline</h4>
                <div className="space-y-3">
                  {orderStatuses.map((status, index) => {
                    const isActive = selectedOrder.status === status.value;
                    const isCompleted =
                      orderStatuses.findIndex(
                        (s) => s.value === selectedOrder.status
                      ) >= index;

                    return (
                      <div
                        key={status.value}
                        className="flex items-center gap-3"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            isCompleted
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <status.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                          <p
                            className={`font-medium ${
                              isActive ? "text-primary" : ""
                            }`}
                          >
                            {status.label}
                          </p>
                          {isActive && (
                            <p className="text-sm text-muted-foreground">
                              Current status -{" "}
                              {new Date(
                                selectedOrder.updated_at
                              ).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Update */}
              <div>
                <h4 className="font-medium mb-2">Update Status</h4>
                <div className="flex gap-2 flex-wrap">
                  {orderStatuses.map((status) => (
                    <Button
                      key={status.value}
                      variant={
                        selectedOrder.status === status.value
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        handleStatusUpdate(selectedOrder.id, status.value)
                      }
                      disabled={selectedOrder.status === status.value}
                    >
                      <status.icon className="mr-2 h-4 w-4" />
                      {status.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
