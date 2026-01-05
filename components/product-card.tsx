"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Star,
  ShoppingCart,
  Package,
  Sparkles,
  Eye,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";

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

interface ProductCardProps {
  product: Product;
  showNewBadge?: boolean;
}

export function ProductCard({
  product,
  showNewBadge = false,
}: ProductCardProps) {
  const router = useRouter();
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  const isNew =
    showNewBadge ||
    (() => {
      const createdDate = new Date(product.created_at);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - createdDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7; // Consider new if less than 7 days old
    })();

  const discountPercentage = product.sale_price
    ? Math.round(
        ((Number(product.price) - Number(product.sale_price)) /
          Number(product.price)) *
          100
      )
    : 0;

  // Check if user is logged in
  const getToken = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("token");
    }
    return null;
  };

  // Handle favorite toggle
  const handleFavoriteToggle = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation
    e.stopPropagation(); // Prevent event bubbling

    const token = getToken();
    if (!token) {
      toast.info("Please login to add favorites");
      router.push("/login");
      return;
    }

    setFavoriteLoading(true);
    try {
      const method = isFavorited ? "DELETE" : "POST";
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/favorite`,
        {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setIsFavorited(!isFavorited);
        toast.success(
          isFavorited
            ? "Removed from favorites"
            : "Added to favorites"
        );
      } else {
        toast.error("Failed to update favorite");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setFavoriteLoading(false);
    }
  };

  // Handle add to cart
  const handleAddToCart = async () => {
    const token = getToken();
    if (!token) {
      toast.error("Please login to add items to cart");
      router.push("/login");
      return;
    }

    setAddingToCart(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/cart`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            quantity: quantity,
          }),
        }
      );

      if (response.ok) {
        toast.success(`Added ${quantity} ${product.name}(s) to cart!`);
        setCartSheetOpen(false);
        setQuantity(1); // Reset quantity
      } else {
        toast.error("Failed to add item to cart");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <Card className="group hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 border-0 shadow-md overflow-hidden bg-gradient-to-b from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-900/50">
      <div className="relative">
        <Link href={`/products/${product.slug}`}>
          <div className="aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 relative">
            {product.images && product.images.length > 0 ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg";
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-2 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                    <Package className="h-8 w-8 text-gray-500 dark:text-gray-400" />
                  </div>
                  <span className="text-gray-500 dark:text-gray-400 text-sm">
                    No image
                  </span>
                </div>
              </div>
            )}

            {/* Overlay gradient on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </Link>

        {/* Enhanced Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {isNew && (
            <Badge
              variant="default"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold shadow-lg animate-pulse text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1"
            >
              <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
              New
            </Badge>
          )}
          {product.is_featured && (
            <Badge
              variant="secondary"
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-lg text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1"
            >
              <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1 fill-current" />
              Featured
            </Badge>
          )}
          {discountPercentage > 0 && (
            <Badge
              variant="destructive"
              className="bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg animate-bounce text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1"
            >
              -{discountPercentage}% OFF
            </Badge>
          )}
        </div>

        {/* Enhanced Action Buttons */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
          <div className="flex flex-col gap-2">
            <Button
              size="icon"
              variant="secondary"
              className="h-9 w-9 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-white/90 hover:bg-white hover:scale-110"
              onClick={handleFavoriteToggle}
              disabled={favoriteLoading}
            >
              <Heart
                className={`h-4 w-4 transition-colors ${
                  isFavorited
                    ? "fill-red-500 text-red-500"
                    : "text-red-500 hover:fill-red-500"
                }`}
              />
            </Button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCartSheetOpen(true);
              }}
              className="h-9 w-9 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 bg-white/90 hover:bg-white hover:scale-110 flex items-center justify-center"
            >
              <ShoppingCart className="h-4 w-4 text-primary hover:text-primary transition-colors" />
            </button>
          </div>
        </div>

        {/* Stock status with better styling */}
        {!product.in_stock && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <Badge
              variant="secondary"
              className="bg-white/90 text-black font-semibold px-4 py-2 shadow-lg"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Out of Stock
            </Badge>
          </div>
        )}

        {/* Quick view indicator */}
        <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Badge
            variant="outline"
            className="bg-white/80 text-gray-700 border-gray-300"
          >
            <Eye className="h-3 w-3 mr-1" />
            Quick View
          </Badge>
        </div>
      </div>

      <CardContent className="p-3 sm:p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-xs sm:text-sm text-foreground hover:text-primary transition-colors line-clamp-2 mb-1.5 sm:mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-1.5 sm:mb-2">
            <div className="flex items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${
                    i < Math.floor(Number(product.rating) || 0)
                      ? "text-yellow-400 fill-current"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] sm:text-xs text-muted-foreground">
              ({Number(product.rating).toFixed(1)})
            </span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {product.sale_price ? (
            <>
              <span className="font-bold text-sm sm:text-base text-primary">
                ${Number(product.sale_price).toFixed(2)}
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground line-through">
                ${Number(product.price).toFixed(2)}
              </span>
            </>
          ) : (
            <span className="font-bold text-sm sm:text-base text-foreground">
              ${Number(product.price).toFixed(2)}
            </span>
          )}
        </div>
      </CardContent>

      {/* Cart Sheet */}
      <Sheet open={cartSheetOpen} onOpenChange={setCartSheetOpen}>
        <SheetContent className="w-[90vw] sm:w-[400px] md:w-[500px]">
          <SheetHeader>
            <SheetTitle className="flex items-center space-x-2 sm:space-x-3 text-base sm:text-lg">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
                <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
              </div>
              <span>Add to Cart</span>
            </SheetTitle>
          </SheetHeader>

          <div className="mt-4 sm:mt-6 space-y-4 sm:space-y-6">
            {/* Product Info */}
            <div className="flex space-x-3 sm:space-x-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                  {product.name}
                </h3>
                <div className="flex items-center space-x-2 mt-1">
                  {product.sale_price ? (
                    <>
                      <span className="font-bold text-sm sm:text-base text-primary">
                        ${Number(product.sale_price).toFixed(2)}
                      </span>
                      <span className="text-xs sm:text-sm text-muted-foreground line-through">
                        ${Number(product.price).toFixed(2)}
                      </span>
                    </>
                  ) : (
                    <span className="font-bold text-sm sm:text-base text-foreground">
                      ${Number(product.price).toFixed(2)}
                    </span>
                  )}
                </div>
                {product.rating && (
                  <div className="flex items-center space-x-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${
                          i < Math.floor(Number(product.rating) || 0)
                            ? "text-yellow-400 fill-current"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                    <span className="text-[10px] sm:text-xs text-muted-foreground ml-1">
                      ({Number(product.rating).toFixed(1)})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2 sm:space-y-3">
              <label className="block text-xs sm:text-sm font-medium text-foreground">
                Quantity
              </label>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="h-9 w-9 sm:h-10 sm:w-10 text-sm sm:text-base"
                >
                  -
                </Button>
                <span className="w-10 sm:w-12 text-center font-medium text-sm sm:text-base">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.min(99, quantity + 1))}
                  disabled={quantity >= 99}
                  className="h-9 w-9 sm:h-10 sm:w-10 text-sm sm:text-base"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="space-y-2 sm:space-y-3">
              <Button
                onClick={handleAddToCart}
                disabled={addingToCart || !product.in_stock}
                className="w-full h-11 sm:h-12 text-sm sm:text-base"
                size="lg"
              >
                {addingToCart ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Adding to Cart...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="h-4 w-4" />
                    <span>Add to Cart</span>
                  </div>
                )}
              </Button>

              {!product.in_stock && (
                <p className="text-xs sm:text-sm text-red-500 text-center">
                  This item is currently out of stock
                </p>
              )}
            </div>

            {/* Additional Actions */}
            <div className="border-t pt-4 space-y-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setCartSheetOpen(false);
                  router.push(`/products/${product.slug}`);
                }}
              >
                View Full Details
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setCartSheetOpen(false)}
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </Card>
  );
}
