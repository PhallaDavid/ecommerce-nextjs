"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { createBanner, updateBanner } from "@/lib/admin-api";

interface BannerFormProps {
  banner?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function BannerForm({
  banner,
  onSuccess,
  onCancel,
}: BannerFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    link: "",
    is_active: true,
  });
  const [images, setImages] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  useEffect(() => {
    if (banner) {
      setFormData({
        title: banner.title || "",
        link: banner.link || "",
        is_active: banner.is_active !== false,
      });
      setExistingImages(banner.images || []);
    }
  }, [banner]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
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

    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Add all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key === "is_active") {
          formDataToSend.append(key, value ? "1" : "0");
        } else if (value !== "" && value !== null && value !== undefined) {
          formDataToSend.append(key, value.toString());
        }
      });

      // Add images
      images.forEach((image) => {
        formDataToSend.append("images[]", image);
      });

      if (banner) {
        await updateBanner(banner.id, formDataToSend);
        toast.success("Banner updated successfully");
      } else {
        await createBanner(formDataToSend);
        toast.success("Banner created successfully");
      }

      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save banner");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Banner Title *</Label>
        <Input
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          required
          placeholder="Enter banner title"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="link">Link (Optional)</Label>
        <Input
          id="link"
          name="link"
          value={formData.link}
          onChange={handleInputChange}
          placeholder="https://example.com"
          type="url"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="images">Banner Images *</Label>
        <Input
          id="images"
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageChange}
          required={!banner} // Required only for new banners
        />
        <p className="text-sm text-muted-foreground">
          Upload one or more banner images. Recommended size: 1920x600px or similar.
        </p>
        {existingImages.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mt-2">
            {existingImages.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`Banner ${idx + 1}`}
                className="h-24 w-full rounded object-cover border"
              />
            ))}
          </div>
        )}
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

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : banner
            ? "Update Banner"
            : "Create Banner"}
        </Button>
      </div>
    </form>
  );
}
