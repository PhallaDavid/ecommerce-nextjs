"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createRole, updateRole, getPermissions } from "@/lib/admin-api";

interface Role {
  id: number;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  permissions?: Array<{ id: number; name: string; slug: string }>;
}

interface RoleFormProps {
  role?: Role | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RoleForm({ role, onSuccess, onCancel }: RoleFormProps) {
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState<
    Array<{ id: number; name: string; slug: string; module?: string }>
  >([]);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    is_active: true,
    permissions: [] as number[],
  });

  useEffect(() => {
    fetchPermissions();
    if (role) {
      setFormData({
        name: role.name || "",
        slug: role.slug || "",
        description: role.description || "",
        is_active: role.is_active !== undefined ? role.is_active : true,
        permissions: role.permissions?.map((p) => p.id) || [],
      });
    }
  }, [role]);

  const fetchPermissions = async () => {
    try {
      const response = await getPermissions({ per_page: 100 });
      setPermissions(response.permissions?.data || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch permissions");
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: role ? formData.slug : generateSlug(name),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (role) {
        await updateRole(role.id, formData);
        toast.success("Role updated successfully");
      } else {
        await createRole(formData);
        toast.success("Role created successfully");
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save role");
    } finally {
      setLoading(false);
    }
  };

  const groupedPermissions = permissions.reduce((acc, perm) => {
    const module = perm.module || "other";
    if (!acc[module]) {
      acc[module] = [];
    }
    acc[module].push(perm);
    return acc;
  }, {} as Record<string, typeof permissions>);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            value={formData.slug}
            onChange={(e) =>
              setFormData({ ...formData, slug: e.target.value })
            }
            required
          />
          <p className="text-xs text-muted-foreground">
            URL-friendly identifier (e.g., admin, manager)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={3}
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.is_active}
            onChange={(e) =>
              setFormData({ ...formData, is_active: e.target.checked })
            }
            className="rounded"
          />
          <Label htmlFor="is_active">Active</Label>
        </div>

        <div className="space-y-2">
          <Label>Permissions</Label>
          <div className="border rounded-md p-4 max-h-64 overflow-y-auto space-y-4">
            {Object.entries(groupedPermissions).map(([module, perms]) => (
              <div key={module}>
                <h5 className="text-sm font-medium mb-2 capitalize">
                  {module}
                </h5>
                <div className="flex flex-wrap gap-2">
                  {perms.map((permission) => (
                    <label
                      key={permission.id}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(permission.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              permissions: [...formData.permissions, permission.id],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              permissions: formData.permissions.filter(
                                (id) => id !== permission.id
                              ),
                            });
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{permission.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : role ? "Update Role" : "Create Role"}
        </Button>
      </div>
    </form>
  );
}

