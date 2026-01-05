"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { createProduct, updateProduct, getProduct, getCategories } from "@/lib/admin-api";

interface ProductFormProps {
  product?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ProductForm({
  product,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    sale_price: "",
    stock: "",
    category_id: "",
    sku: "",
    barcode: "",
    featured: false,
    is_active: true,
    weight: "",
    length: "",
    width: "",
    height: "",
    promotion_start: "",
    promotion_end: "",
    sizes: [] as string[],
    colors: [] as string[],
  });
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price?.toString() || "",
        sale_price: product.sale_price?.toString() || "",
        stock: product.stock?.toString() || "",
        category_id: product.category_id?.toString() || "",
        sku: product.sku || "",
        barcode: product.barcode || "",
        featured: product.featured || false,
        is_active: product.is_active !== false,
        weight: product.weight?.toString() || "",
        length: product.length?.toString() || "",
        width: product.width?.toString() || "",
        height: product.height?.toString() || "",
        promotion_start: product.promotion_start
          ? new Date(product.promotion_start).toISOString().split("T")[0]
          : "",
        promotion_end: product.promotion_end
          ? new Date(product.promotion_end).toISOString().split("T")[0]
          : "",
        sizes: product.sizes || [],
        colors: product.colors || [],
      });
      setExistingImages(product.images || []);
    }
  }, [product]);

  useEffect(() => {
    // Load categories for category selection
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

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate that sale_price is not greater than price
    const priceValue = parseFloat(formData.price);
    const salePriceValue = parseFloat(formData.sale_price);
    if (formData.sale_price && salePriceValue > priceValue) {
      toast.error("Sale price cannot be greater than regular price");
      return;
    }

    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "sizes" || key === "colors") {
          if (Array.isArray(value) && value.length > 0) {
            value.forEach((item) => formDataToSend.append(`${key}[]`, item));
          }
        } else if (key === "featured" || key === "is_active") {
          formDataToSend.append(key, value ? "1" : "0");
        } else if (key === "category_id") {
          // Only append category_id if it's not empty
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

      if (product) {
        await updateProduct(product.id, formDataToSend);
        toast.success("Product updated successfully");
      } else {
        await createProduct(formDataToSend);
        toast.success("Product created successfully");
      }

      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input
            id="sku"
            name="sku"
            value={formData.sku}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price *</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sale_price">Sale Price</Label>
          <Input
            id="sale_price"
            name="sale_price"
            type="number"
            step="0.01"
            value={formData.sale_price}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stock">Stock *</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category_id">Category</Label>
          <select
            id="category_id"
            name="category_id"
            value={formData.category_id}
            onChange={handleInputChange}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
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

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="weight">Weight (grams)</Label>
          <Input
            id="weight"
            name="weight"
            type="number"
            value={formData.weight}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="length">Length (cm)</Label>
          <Input
            id="length"
            name="length"
            type="number"
            value={formData.length}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="width">Width (cm)</Label>
          <Input
            id="width"
            name="width"
            type="number"
            value={formData.width}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="height">Height (cm)</Label>
          <Input
            id="height"
            name="height"
            type="number"
            value={formData.height}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="promotion_start">Promotion Start</Label>
          <Input
            id="promotion_start"
            name="promotion_start"
            type="date"
            value={formData.promotion_start}
            onChange={handleInputChange}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="promotion_end">Promotion End</Label>
          <Input
            id="promotion_end"
            name="promotion_end"
            type="date"
            value={formData.promotion_end}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Product Images</Label>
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
                alt={`Product ${idx + 1}`}
                className="h-20 w-20 rounded object-cover"
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Switch
            id="featured"
            checked={formData.featured}
            onCheckedChange={(checked) =>
              handleSwitchChange("featured", checked)
            }
          />
          <Label htmlFor="featured">Featured</Label>
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="is_active"
            checked={formData.is_active}
            onCheckedChange={(checked) =>
              handleSwitchChange("is_active", checked)
            }
          />
          <Label htmlFor="is_active">Active</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : product
            ? "Update Product"
            : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
