"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  Settings as SettingsIcon,
  Shield,
  Key,
  UserCheck,
  UserX,
  Edit,
  Trash2,
  Plus,
  Loader2,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { getUsers, updateUser, deleteUser } from "@/lib/admin-api";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  permissions: string[];
  created_at: string;
}

const settingsTabs = [
  {
    id: "general",
    label: "General Settings",
    icon: SettingsIcon,
    href: "/admin/dashboard/settings",
  },
  {
    id: "users",
    label: "User Management",
    icon: Users,
    href: "/admin/dashboard/settings?tab=users",
  },
  {
    id: "roles",
    label: "Roles & Permissions",
    icon: Shield,
    href: "/admin/dashboard/settings?tab=roles",
  },
];

const userRoles = [
  { value: "admin", label: "Administrator", color: "destructive" },
  { value: "manager", label: "Manager", color: "default" },
  { value: "staff", label: "Staff", color: "secondary" },
  { value: "viewer", label: "Viewer", color: "outline" },
];

const permissions = [
  { id: "products", label: "Manage Products", description: "Create, edit, delete products" },
  { id: "orders", label: "Manage Orders", description: "View and process orders" },
  { id: "users", label: "Manage Users", description: "Create and edit user accounts" },
  { id: "analytics", label: "View Analytics", description: "Access reports and analytics" },
  { id: "settings", label: "System Settings", description: "Modify system configuration" },
];

export default function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "general";

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getUsers({ per_page: 50 });
      setUsers(response.users?.data || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setSelectedPermissions(user.permissions || []);
    setIsEditDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;

    try {
      const updatedUser = {
        ...editingUser,
        permissions: selectedPermissions,
      };

      await updateUser(editingUser.id, updatedUser);
      toast.success("User updated successfully");
      setIsEditDialogOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || "Failed to update user");
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
      await deleteUser(userId);
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete user");
    }
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Store Information</CardTitle>
          <CardDescription>Basic information about your store</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="store-name">Store Name</Label>
              <Input id="store-name" defaultValue="R4kie Store" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="store-email">Contact Email</Label>
              <Input id="store-email" type="email" defaultValue="admin@r4kie.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="store-description">Description</Label>
            <Input id="store-description" defaultValue="Your premier online shopping destination" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Preferences</CardTitle>
          <CardDescription>Configure system-wide settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Send email notifications for orders</p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Maintenance Mode</Label>
              <p className="text-sm text-muted-foreground">Put the store in maintenance mode</p>
            </div>
            <Switch />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Debug Mode</Label>
              <p className="text-sm text-muted-foreground">Enable debug logging</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderUsersManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">User Management</h2>
          <p className="text-muted-foreground">Manage user accounts, roles, and permissions</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading users...</p>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={userRoles.find(r => r.value === user.role)?.color as any || "secondary"}>
                        {userRoles.find(r => r.value === user.role)?.label || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.is_active ? "default" : "secondary"}>
                        {user.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {user.permissions?.slice(0, 2).map((perm) => (
                          <Badge key={perm} variant="outline" className="text-xs">
                            {perm}
                          </Badge>
                        ))}
                        {user.permissions && user.permissions.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{user.permissions.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderRolesPermissions = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Roles & Permissions</h2>
        <p className="text-muted-foreground">Configure user roles and their permissions</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {userRoles.map((role) => (
          <Card key={role.value}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Badge variant={role.color as any}>{role.label}</Badge>
              </CardTitle>
              <CardDescription>
                Permissions for {role.label.toLowerCase()} role
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {permissions.map((permission) => (
                  <div key={permission.id} className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">{permission.label}</Label>
                      <p className="text-sm text-muted-foreground">{permission.description}</p>
                    </div>
                    <Switch
                      defaultChecked={role.value === "admin" || (role.value === "manager" && ["products", "orders", "analytics"].includes(permission.id))}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>  
    </div>
  );

  return (
    <div className="space-y-6 lg:pl-20">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your store settings and user permissions</p>
      </div>

      {/* Settings Navigation */}
      <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit">
        {settingsTabs.map((tab) => (
          <Link key={tab.id} href={tab.href}>
            <Button
              variant={activeTab === tab.id ? "default" : "ghost"}
              size="sm"
              className="gap-2"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Button>
          </Link>
        ))}
      </div>

      {/* Settings Content */}
      <div className="mt-6">
        {activeTab === "general" && renderGeneralSettings()}
        {activeTab === "users" && renderUsersManagement()}
        {activeTab === "roles" && renderRolesPermissions()}
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user role and permissions
            </DialogDescription>
          </DialogHeader>

          {editingUser && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={editingUser.name} readOnly />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={editingUser.email} readOnly />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Current Role</Label>
                <div className="flex gap-2">
                  {userRoles.map((role) => (
                    <Button
                      key={role.value}
                      variant={editingUser.role === role.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setEditingUser({ ...editingUser, role: role.value })}
                    >
                      {role.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid gap-3 md:grid-cols-2">
                  {permissions.map((permission) => (
                    <div key={permission.id} className="flex items-center space-x-2">
                      <Switch
                        id={permission.id}
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedPermissions([...selectedPermissions, permission.id]);
                          } else {
                            setSelectedPermissions(
                              selectedPermissions.filter(p => p !== permission.id)
                            );
                          }
                        }}
                      />
                      <div>
                        <Label htmlFor={permission.id} className="font-medium">
                          {permission.label}
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          {permission.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveUser}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
