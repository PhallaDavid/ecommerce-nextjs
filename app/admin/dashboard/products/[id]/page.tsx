"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getProduct, deleteProduct } from "@/lib/admin-api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProductForm } from "@/components/admin/product-form";

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const productId = Number(params.id);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      // First try admin endpoint, fallback to public endpoint
      try {
        const response = await getProduct(productId);
        setProduct(response.product || response);
      } catch (error) {
        // Fallback to public API
        const response = await fetch(
          `http://127.0.0.1:8000/api/products/${productId}`
        );
        const data = await response.json();
        setProduct(data);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch product");
      router.push("/admin/dashboard/products");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteProduct(productId);
      toast.success("Product deleted successfully");
      router.push("/admin/dashboard/products");
    } catch (error: any) {
      toast.error(error.message || "Failed to delete product");
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    fetchProduct();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Product not found</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/admin/dashboard/products")}
            className="hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="text-muted-foreground">Product Details</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogDescription>
                  Update product information
                </DialogDescription>
              </DialogHeader>
              <ProductForm
                product={product}
                onSuccess={handleFormSuccess}
                onCancel={() => setIsFormOpen(false)}
              />
            </DialogContent>
          </Dialog>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Product Images</CardTitle>
          </CardHeader>
          <CardContent>
            {product.images && product.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {product.images.map((img: string, idx: number) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-48 rounded-lg object-cover"
                  />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 rounded-lg bg-muted">
                <span className="text-muted-foreground">No images</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Name
              </label>
              <p className="text-lg font-semibold">{product.name}</p>
            </div>

            <Separator />

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                SKU
              </label>
              <p>{product.sku || "N/A"}</p>
            </div>

            <Separator />

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Category
              </label>
              <p>{product.category?.name || "Uncategorized"}</p>
            </div>

            <Separator />

              <div className="flex gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Price
                </label>
                <p className="text-lg font-semibold">
                  ${parseFloat(product.price || "0").toFixed(2)}
                </p>
              </div>
              {product.sale_price && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Sale Price
                  </label>
                  <p className="text-lg font-semibold text-green-600">
                    ${parseFloat(product.sale_price).toFixed(2)}
                  </p>
                </div>
              )}
            </div>

            <Separator />

            <div>
              <label className="text-sm font-medium text-muted-foreground">
                Stock
              </label>
              <p className="text-lg">{product.stock || 0} units</p>
            </div>

            <Separator />

            <div className="flex gap-2">
              <Badge variant={product.is_active ? "default" : "secondary"}>
                {product.is_active ? "Active" : "Inactive"}
              </Badge>
              {product.featured && <Badge variant="outline">Featured</Badge>}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {product.description || "No description available"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Product Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Weight
                </label>
                <p>{product.weight ? `${product.weight}g` : "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Dimensions
                </label>
                <p>
                  {product.length && product.width && product.height
                    ? `${product.length} × ${product.width} × ${product.height} cm`
                    : "N/A"}
                </p>
              </div>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <>
                <Separator />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Sizes
                  </label>
                  <div className="flex gap-2 mt-2">
                    {product.sizes.map((size: string, idx: number) => (
                      <Badge key={idx} variant="outline">
                        {size}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {product.colors && product.colors.length > 0 && (
              <>
                <Separator />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Colors
                  </label>
                  <div className="flex gap-2 mt-2">
                    {product.colors.map((color: string, idx: number) => (
                      <Badge key={idx} variant="outline">
                        {color}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {(product.promotion_start || product.promotion_end) && (
          <Card>
            <CardHeader>
              <CardTitle>Promotion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {product.promotion_start && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Start Date
                  </label>
                  <p>
                    {new Date(product.promotion_start).toLocaleDateString()}
                  </p>
                </div>
              )}
              {product.promotion_end && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    End Date
                  </label>
                  <p>{new Date(product.promotion_end).toLocaleDateString()}</p>
                </div>
              )}
              {product.discount_percent && (
                <div>
                  <Badge variant="default">
                    {product.discount_percent}% OFF
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
