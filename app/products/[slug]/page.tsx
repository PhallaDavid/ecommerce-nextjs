"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Star,
  Truck,
  Shield,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  sale_price: string;
  discount_percent: number;
  images: string[];
  category: {
    id: number;
    name: string;
    slug: string;
  };
  category_id: number;
  colors: string[];
  sizes: string[];
  in_stock: boolean;
  stock: number;
  rating: string;
  sold_count: number;
  weight: number;
  length: number;
  width: number;
  height: number;
  is_active: boolean;
  featured: boolean;
  barcode: string | null;
  sku: string;
  promotion_start: string | null;
  promotion_end: string | null;
  promotion_price: string | null;
  created_at: string;
  updated_at: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [newReview, setNewReview] = useState({ comment: "", rating: 5 });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/products/${slug}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch product");
        }
        const result = await response.json();
        const productData = result.product || result.data || result;
        setProduct(productData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      if (!product?.id) return;

      setReviewsLoading(true);
      try {
        const response = await fetch(
          `http://127.0.0.1:8000/api/products/${product.id}/reviews`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch reviews");
        }
        const reviewsData = await response.json();
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    if (slug) {
      fetchProduct();
    }

    if (product?.id) {
      fetchReviews();
    }
  }, [slug, product?.id]);

  const handleAddToCart = async () => {
    if (!product) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to add items to cart");
      return;
    }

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
      } else {
        toast.error("Failed to add item to cart");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    }
  };

  const handleAddToFavorites = async () => {
    if (!product) return;

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to add favorites");
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/favorite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        toast.success("Added to favorites!");
      } else {
        toast.error("Failed to add to favorites");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!product?.id || !newReview.comment.trim()) return;

    setSubmittingReview(true);
    try {
      // Get token from localStorage
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login to submit a review");
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${product.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            comment: newReview.comment,
            rating: newReview.rating,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit review");
      }

      const newReviewData = await response.json();

      // Add the new review to the list
      setReviews((prev) => [newReviewData, ...prev]);

      // Reset form
      setNewReview({ comment: "", rating: 5 });

      toast.success("Review submitted successfully!");
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error("Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (
    rating: number,
    interactive = false,
    onRatingChange?: (rating: number) => void
  ) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() =>
              interactive && onRatingChange && onRatingChange(star)
            }
            className={`h-4 w-4 ${
              interactive ? "cursor-pointer hover:scale-110" : "cursor-default"
            } transition-transform`}
          >
            <Star
              className={`h-4 w-4 ${
                star <= rating
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image skeleton */}
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="w-20 h-20 rounded-lg" />
              ))}
            </div>
          </div>

          {/* Content skeleton */}
          <div className="space-y-6">
            <div>
              <Skeleton className="h-8 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">
            {error ? "Error loading product" : "Product not found"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {error || "The product you're looking for doesn't exist."}
          </p>
          <Link href="/">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOnPromotion =
    product.promotion_price && product.promotion_price !== product.price;
  const displayPrice = isOnPromotion ? product.promotion_price : product.price;
  const originalPrice = product.price;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-foreground">
          Categories
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${product.category.slug}`}
          className="hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-square relative overflow-hidden rounded-lg bg-gray-100">
            <img
              src={product.images[selectedImage] || "/placeholder-product.jpg"}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                const img = e.currentTarget;
                img.src = "/placeholder-product.jpg";
              }}
            />
            {product.discount_percent > 0 && (
              <Badge className="absolute top-4 left-4 bg-red-500 hover:bg-red-600">
                -{product.discount_percent}%
              </Badge>
            )}
          </div>

          {/* Thumbnail Images */}
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index
                      ? "border-primary"
                      : "border-gray-200"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.src = "/placeholder-product.jpg";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="space-y-6">
          {/* Title and Rating */}
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {product.name}
            </h1>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{product.rating}</span>
                <span className="text-sm text-muted-foreground">
                  ({product.sold_count} sold)
                </span>
              </div>
              <Badge variant={product.in_stock ? "secondary" : "destructive"}>
                {product.in_stock ? "In Stock" : "Out of Stock"}
              </Badge>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center space-x-3">
            <span className="text-3xl font-bold text-primary">
              ${displayPrice}
            </span>
            {isOnPromotion && (
              <span className="text-xl text-muted-foreground line-through">
                ${originalPrice}
              </span>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Product Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-1">Category</h4>
              <Link href={`/categories/${product.category.slug}`}>
                <Badge
                  variant="outline"
                  className="hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  {product.category.name}
                </Badge>
              </Link>
            </div>
            <div>
              <h4 className="font-semibold mb-1">Stock</h4>
              <span className="text-sm text-muted-foreground">
                {product.stock} available
              </span>
            </div>
            {product.sku && (
              <div>
                <h4 className="font-semibold mb-1">SKU</h4>
                <span className="text-sm text-muted-foreground">
                  {product.sku}
                </span>
              </div>
            )}
            <div>
              <h4 className="font-semibold mb-1">Weight</h4>
              <span className="text-sm text-muted-foreground">
                {product.weight}g
              </span>
            </div>
          </div>

          {/* Variants */}
          {(product.colors.length > 0 || product.sizes.length > 0) && (
            <div className="space-y-4">
              {product.colors.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Colors</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color, index) => (
                      <Button key={index} variant="outline" size="sm">
                        {color}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              {product.sizes.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Sizes</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size, index) => (
                      <Button key={index} variant="outline" size="sm">
                        {size}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quantity and Actions */}
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setQuantity(Math.min(product.stock, quantity + 1))
                  }
                  disabled={quantity >= product.stock}
                >
                  +
                </Button>
              </div>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                className="flex-1"
                size="lg"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
              <Button
                variant="outline"
                onClick={handleAddToFavorites}
                size="lg"
              >
                <Heart className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Shipping & Returns */}
          <div className="space-y-3 pt-6 border-t">
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <Truck className="h-4 w-4" />
              <span>Free shipping on orders over $50</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>2-year warranty included</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-muted-foreground">
              <RotateCcw className="h-4 w-4" />
              <span>30-day return policy</span>
            </div>
          </div>
        </div>
      </div>
      <Card className="">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4">Product Dimensions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {product.length}cm
              </div>
              <div className="text-sm text-muted-foreground">Length</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {product.width}cm
              </div>
              <div className="text-sm text-muted-foreground">Width</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {product.height}cm
              </div>
              <div className="text-sm text-muted-foreground">Height</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {product.weight}g
              </div>
              <div className="text-sm text-muted-foreground">Weight</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <div className="mt-12 space-y-8">
        {/* Reviews Section */}
        <Card className=" border-1">
          <CardContent className="">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <div className=" bg-primary/10 rounded-full">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    Customer Reviews
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    See what others are saying
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Badge
                  variant="secondary"
                  className="px-3 py-1 text-sm font-medium"
                >
                  {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
                </Badge>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Comment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center space-x-3">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <Star className="h-5 w-5 text-primary" />
                        </div>
                        <span>Share Your Experience</span>
                      </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmitReview} className="space-y-6">
                      <div className="space-y-3">
                        <label className="block text-sm font-medium text-foreground">
                          How would you rate this product?
                        </label>
                        <div className="flex items-center space-x-2">
                          {renderStars(newReview.rating, true, (rating) =>
                            setNewReview((prev) => ({ ...prev, rating }))
                          )}
                          <span className="text-sm text-muted-foreground ml-2">
                            {newReview.rating} out of 5 stars
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label
                          htmlFor="review-comment"
                          className="block text-sm font-medium text-foreground"
                        >
                          Your Review
                        </label>
                        <textarea
                          id="review-comment"
                          value={newReview.comment}
                          onChange={(e) =>
                            setNewReview((prev) => ({
                              ...prev,
                              comment: e.target.value,
                            }))
                          }
                          placeholder="Tell others about your experience with this product..."
                          className="w-full p-4 border-2 border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors "
                          rows={5}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          {newReview.comment.length}/1000 characters
                        </p>
                      </div>
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={
                            submittingReview || !newReview.comment.trim()
                          }
                          className="px-8 py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors shadow-md hover:shadow-lg"
                        >
                          {submittingReview ? (
                            <div className="flex items-center space-x-2">
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>Submitting...</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <Star className="h-4 w-4" />
                              <span>Submit Review</span>
                            </div>
                          )}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {reviewsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="p-4 border rounded-lg ">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div>
                            <Skeleton className="h-4 w-24 mb-1" />
                            <Skeleton className="h-3 w-16" />
                          </div>
                        </div>
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="p-4 border rounded-lg ">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-primary">
                              {review.user?.name?.charAt(0)?.toUpperCase() ||
                                "?"}
                            </span>
                          </div>
                          <div>
                            <div className="font-semibold text-foreground text-sm">
                              {review.user?.name || "Anonymous"}
                            </div>
                            <div className="flex items-center space-x-2">
                              {renderStars(review.rating)}
                              <span className="text-xs text-muted-foreground">
                                {review.rating}/5
                              </span>
                            </div>
                          </div>
                        </div>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              View Review
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="flex items-center space-x-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center">
                                  <span className="text-lg font-semibold text-primary">
                                    {review.user?.name
                                      ?.charAt(0)
                                      ?.toUpperCase() || "?"}
                                  </span>
                                </div>
                                <div>
                                  <div className="font-semibold text-xl">
                                    {review.user?.name || "Anonymous"}
                                  </div>
                                  <div className="flex items-center space-x-2 mt-1">
                                    {renderStars(review.rating)}
                                    <span className="text-sm text-muted-foreground">
                                      {review.rating} out of 5 stars
                                    </span>
                                  </div>
                                </div>
                              </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="text-sm text-muted-foreground">
                                Posted on{" "}
                                {new Date(review.created_at).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )}
                              </div>
                              <div className="text-foreground leading-relaxed text-base">
                                {review.comment}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="h-10 w-10 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-semibold text-foreground mb-2">
                    No reviews yet
                  </h4>
                  <p className="text-muted-foreground max-w-sm mx-auto">
                    Be the first to share your thoughts about this product and
                    help other customers make informed decisions.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Dimensions */}
      </div>
    </div>
  );
}
