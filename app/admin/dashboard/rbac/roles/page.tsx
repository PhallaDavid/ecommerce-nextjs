"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Edit, Trash2, Shield, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/dialog";
import {
  getRoles,
  getRole,
  deleteRole,
  assignPermissionToRole,
  revokePermissionFromRole,
} from "@/lib/admin-api";
import { RoleForm } from "@/components/admin/role-form";
import { Skeleton } from "@/components/ui/skeleton";

interface Role {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  permissions_count?: number;
  users_count?: number;
  permissions?: Array<{ id: number; name: string; slug: string; module?: string }>;
  created_at: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [permissionDialogOpen, setPermissionDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await getRoles({
        per_page: 15,
        search: search || undefined,
      });
      setRoles(response.roles?.data || []);
      setTotalPages(response.roles?.last_page || 1);
      setPage(response.roles?.current_page || 1);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch roles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [search]);

  const handleDeleteClick = (role: Role) => {
    setRoleToDelete(role);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!roleToDelete) return;

    try {
      await deleteRole(roleToDelete.id);
      toast.success("Role deleted successfully");
      fetchRoles();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete role");
    } finally {
      setDeleteConfirmOpen(false);
      setRoleToDelete(null);
    }
  };

  const handleEdit = (role: Role) => {
    setEditingRole(role);
    setIsFormOpen(true);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingRole(null);
    fetchRoles();
  };

  const handleManagePermissions = async (role: Role) => {
    try {
      const response = await getRole(role.id);
      setSelectedRole(response.role);
      setPermissionDialogOpen(true);
    } catch (error: any) {
      toast.error(error.message || "Failed to load role details");
    }
  };

  const handleAssignPermission = async (permissionId: number) => {
    if (!selectedRole) return;
    try {
      await assignPermissionToRole(selectedRole.id, permissionId);
      toast.success("Permission assigned successfully");
      handleManagePermissions(selectedRole);
    } catch (error: any) {
      toast.error(error.message || "Failed to assign permission");
    }
  };

  const handleRevokePermission = async (permissionId: number) => {
    if (!selectedRole) return;
    try {
      await revokePermissionFromRole(selectedRole.id, permissionId);
      toast.success("Permission revoked successfully");
      handleManagePermissions(selectedRole);
    } catch (error: any) {
      toast.error(error.message || "Failed to revoke permission");
    }
  };

  return (
    <div className="space-y-6 lg:pl-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Role Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage roles and their permissions
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingRole(null)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Role
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRole ? "Edit Role" : "Create New Role"}
              </DialogTitle>
              <DialogDescription>
                {editingRole
                  ? "Update role information and permissions"
                  : "Create a new role with specific permissions"}
              </DialogDescription>
            </DialogHeader>
            <RoleForm
              role={editingRole}
              onSuccess={handleFormSuccess}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Roles</CardTitle>
          <CardDescription>
            View and manage all roles in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search roles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : roles.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No roles found
            </div>
          ) : (
            <>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Permissions</TableHead>
                      <TableHead>Users</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roles.map((role) => (
                      <TableRow key={role.id}>
                        <TableCell className="font-medium">{role.name}</TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {role.slug}
                          </code>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {role.description || "-"}
                        </TableCell>
                        <TableCell>{role.permissions_count || 0}</TableCell>
                        <TableCell>{role.users_count || 0}</TableCell>
                        <TableCell>
                          <Badge
                            variant={role.is_active ? "default" : "secondary"}
                          >
                            {role.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleManagePermissions(role)}
                            >
                              <Shield className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(role)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteClick(role)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete <strong>{roleToDelete?.name}</strong>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Permission Management Dialog */}
      <Dialog open={permissionDialogOpen} onOpenChange={setPermissionDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Manage Permissions for {selectedRole?.name}
            </DialogTitle>
            <DialogDescription>
              Assign or revoke permissions for this role
            </DialogDescription>
          </DialogHeader>
          {selectedRole && (
            <PermissionManagementDialog
              role={selectedRole}
              onAssign={handleAssignPermission}
              onRevoke={handleRevokePermission}
              onClose={() => setPermissionDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Permission Management Component
function PermissionManagementDialog({
  role,
  onAssign,
  onRevoke,
  onClose,
}: {
  role: Role;
  onAssign: (permissionId: number) => void;
  onRevoke: (permissionId: number) => void;
  onClose: () => void;
}) {
  const [availablePermissions, setAvailablePermissions] = useState<
    Array<{ id: number; name: string; slug: string; module?: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState<string>("all");

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/admin/rbac/permissions?per_page=100",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) throw new Error("Failed to fetch permissions");
      const data = await response.json();
      setAvailablePermissions(data.permissions?.data || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch permissions");
    } finally {
      setLoading(false);
    }
  };

  const rolePermissionIds = role.permissions?.map((p) => p.id) || [];
  const modules = Array.from(
    new Set(availablePermissions.map((p) => p.module || "other"))
  );

  const filteredPermissions = availablePermissions.filter((p) => {
    if (selectedModule === "all") return true;
    return (p.module || "other") === selectedModule;
  });

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium mb-2 block">Filter by Module</label>
        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm"
        >
          <option value="all">All Modules</option>
          {modules.map((module) => (
            <option key={module} value={module}>
              {module.charAt(0).toUpperCase() + module.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="text-sm font-medium mb-2">Current Permissions</h4>
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
          {role.permissions && role.permissions.length > 0 ? (
            role.permissions.map((permission) => (
              <Badge key={permission.id} variant="default" className="gap-1">
                {permission.name}
                <button
                  onClick={() => onRevoke(permission.id)}
                  className="ml-1 hover:bg-destructive/20 rounded"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">
              No permissions assigned
            </span>
          )}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium mb-2">Available Permissions</h4>
        {loading ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : (
          <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
            {filteredPermissions
              .filter((permission) => !rolePermissionIds.includes(permission.id))
              .map((permission) => (
                <Badge
                  key={permission.id}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary/10"
                  onClick={() => onAssign(permission.id)}
                >
                  {permission.name}
                </Badge>
              ))}
            {filteredPermissions.filter(
              (permission) => !rolePermissionIds.includes(permission.id)
            ).length === 0 && (
              <span className="text-sm text-muted-foreground">
                All permissions assigned
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <Button onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}


