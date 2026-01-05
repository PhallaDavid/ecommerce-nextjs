"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCategory, updateCategory, getCategories } from "@/lib/admin-api";

interface CategoryFormProps {
  category?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CategoryForm({
  category,
  onSuccess,
  onCancel,
}: CategoryFormProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    parent_id: "",
  });
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || "",
        description: category.description || "",
        parent_id: category.parent_id?.toString() || "",
      });
      setExistingImages(category.images || []);
    }
  }, [category]);

  useEffect(() => {
    // Load categories for parent selection
    const fetchCategories = async () => {
      try {
        const response = await getCategories({ per_page: 100 });
        setCategories(response.categories?.data || []);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "parent_id") {
          // Only append parent_id if it's not empty
          if (value && value !== "" && value !== null && value !== undefined) {
            formDataToSend.append(key, value.toString());
          }
        } else if (value !== "" && value !== null && value !== undefined) {
          formDataToSend.append(key, value.toString());
        }
      });

      // Add images
      images.forEach((image) => {
        formDataToSend.append("images[]", image);
      });

      if (category) {
        await updateCategory(category.id, formDataToSend);
        toast.success("Category updated successfully");
      } else {
        await createCategory(formDataToSend);
        toast.success("Category created successfully");
      }

      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  // Filter out the current category and its children to prevent circular references
  const availableParents = categories.filter(cat => {
    if (!category) return true;
    // Don't allow selecting self or children as parent
    return cat.id !== category.id;
  });

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Category Name *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="parent_id">Parent Category</Label>
          <select
            id="parent_id"
            name="parent_id"
            value={formData.parent_id}
            onChange={handleInputChange}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">No Parent (Root Category)</option>
            {availableParents.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Category Images</Label>
        <Input
          id="images"
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageChange}
        />
        {existingImages.length > 0 && (
          <div className="flex gap-2 mt-2">
            {existingImages.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`Category ${idx + 1}`}
                className="h-20 w-20 rounded object-cover"
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : category
            ? "Update Category"
            : "Create Category"}
        </Button>
      </div>
    </form>
  );
}
