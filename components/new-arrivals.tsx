"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { useTranslation } from "@/contexts/TranslationContext";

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

export function NewArrivals() {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        // Fetch products and sort by newest first
        const response = await fetch('http://127.0.0.1:8000/api/products?per_page=8');
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const result = await response.json();

        // Handle different response formats
        const productData = result.products?.data || result.data || result;
        const productsArray = Array.isArray(productData) ? productData : [];

        // Sort by creation date (newest first) and take first 8
        const sortedProducts = productsArray
          .sort((a: Product, b: Product) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )
          .slice(0, 8);

        setProducts(sortedProducts);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchNewArrivals();
  }, []);

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center h-32 bg-red-50 rounded-lg">
          <span className="text-red-600">{t("errorLoading")} {t("newArrivals").toLowerCase()}: {error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-6 sm:mb-8">    
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary" /> */}
            <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-foreground">{t("newArrivals")}</h2>
          </div>
          <Link href="/products?sort=newest">
            <Button variant="ghost" className="gap-1.5 sm:gap-2 text-primary hover:text-primary hover:bg-primary/10 text-xs sm:text-sm">
              {t("viewAll")}
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </Link>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">{t("discoverLatest")}</p>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex items-center justify-center h-32">
          <span className="text-muted-foreground">{t("noNewArrivals")}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showNewBadge={true}
            />
          ))}
        </div>
      )}

      {/* Call to Action */}
      {products.length > 0 && (
        <div className="text-center mt-6 sm:mt-8">
          <Link href="/products?sort=newest">
            <Button size="lg" className="gap-2 text-sm sm:text-base h-11 sm:h-12">
              {t("exploreAllNewArrivals")}
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
