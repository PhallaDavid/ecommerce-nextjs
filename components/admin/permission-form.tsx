"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createPermission, updatePermission } from "@/lib/admin-api";

interface Permission {
  id: number;
  name: string;
  slug: string;
  description?: string;
  module?: string;
}

interface PermissionFormProps {
  permission?: Permission | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const MODULES = [
  "users",
  "roles",
  "permissions",
  "products",
  "orders",
  "categories",
  "dashboard",
  "banners",
  "other",
];

export function PermissionForm({
  permission,
  onSuccess,
  onCancel,
}: PermissionFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    module: "",
  });

  useEffect(() => {
    if (permission) {
      setFormData({
        name: permission.name || "",
        slug: permission.slug || "",
        description: permission.description || "",
        module: permission.module || "",
      });
    }
  }, [permission]);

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
      slug: permission ? formData.slug : generateSlug(name),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (permission) {
        await updatePermission(permission.id, formData);
        toast.success("Permission updated successfully");
      } else {
        await createPermission(formData);
        toast.success("Permission created successfully");
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save permission");
    } finally {
      setLoading(false);
    }
  };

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
            URL-friendly identifier (e.g., view-users, create-products)
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="module">Module</Label>
          <select
            id="module"
            value={formData.module}
            onChange={(e) =>
              setFormData({ ...formData, module: e.target.value })
            }
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
          >
            <option value="">Select a module</option>
            {MODULES.map((module) => (
              <option key={module} value={module}>
                {module.charAt(0).toUpperCase() + module.slice(1)}
              </option>
            ))}
          </select>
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
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : permission
            ? "Update Permission"
            : "Create Permission"}
        </Button>
      </div>
    </form>
  );
}

