"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2, Package } from "lucide-react";
import { toast } from "sonner";

import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  sale_price?: number;
  images: string[];
  rating?: number;
  is_featured?: boolean;
  in_stock?: boolean;
  created_at: string;
}

export default function FavoritesPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      toast.info("Please login to view your favorites");
      router.push("/signin");
      return;
    }

    try {
      setUser(JSON.parse(userData));
      fetchFavorites(token);
    } catch (error) {
      toast.error("Invalid user session");
      router.push("/signin");
    }
  }, [router]);

  const fetchFavorites = async (token: string) => {
    try {
      setLoading(true);
      // TODO: Replace with actual favorites API endpoint when available
      // For now, fetch some products as placeholder
      const response = await fetch("http://127.0.0.1:8000/api/products?per_page=6", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const products = result.products?.data || result.data || result;

        // Simulate favorites by taking first few products
        // In real implementation, this would come from favorites API
        setFavorites(products.slice(0, 6));
      } else {
        toast.error("Failed to load favorites");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (productId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${productId}/favorite`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setFavorites(favorites.filter(product => product.id !== productId));
        toast.success("Removed from favorites");
      } else {
        toast.error("Failed to remove from favorites");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-2 mb-8">
            <h1 className="text-2xl font-bold tracking-tight">My Favorites</h1>
            <p className="text-muted-foreground">Your saved products</p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading favorites...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="space-y-2 mb-8">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">My Favorites</h1>
              <p className="text-muted-foreground">Your saved products</p>
            </div>
          </div>
        </div>

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Start browsing and save your favorite products to see them here.
              </p>
              <Button onClick={() => router.push("/products")}>
                Browse Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {favorites.map((product) => (
              <div key={product.id} className="relative group">
                <ProductCard product={product} showNewBadge={false} />

                {/* Remove from favorites button */}
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                  onClick={() => handleRemoveFavorite(product.id)}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {favorites.length > 0 && (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground">
              Showing {favorites.length} favorite{favorites.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
