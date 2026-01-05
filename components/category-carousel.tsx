"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Grid3X3, ArrowRight } from "lucide-react";
import { useTranslation } from "@/contexts/TranslationContext";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Autoplay from "embla-carousel-autoplay";

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent_id?: number;
  images?: string[];
  created_at: string;
  updated_at: string;
}

interface CategoryCarouselProps {
  onCategorySelect?: (categorySlug: string) => void;
}

export function CategoryCarousel({ onCategorySelect }: CategoryCarouselProps) {
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/categories");
        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }
        const result = await response.json();
        // API returns categories in different formats, handle both
        const categoryData = result.categories?.data || result.data || result;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="h-32 w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-32 bg-red-50 rounded-lg">
          <span className="text-red-600">
            Error loading categories: {error}
          </span>
        </div>
      </div>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  // Get only top-level categories (no parent)
  const topLevelCategories = categories.filter((cat) => !cat.parent_id);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3">
            {/* <Grid3X3 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" /> */}
            <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-foreground">
              {t("category")}
            </h2>
          </div>
          <Link href="/category">
            <Button
              variant="ghost"
              className="gap-1.5 sm:gap-2 text-primary cursor-pointer hover:text-primary hover:bg-primary/10 text-xs sm:text-sm"
            >
              {t("seeAll")}
              <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </Link>
        </div>
        <p className="text-xs sm:text-sm text-muted-foreground">
          {t("discoverCategories")}
        </p>
      </div>

      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 4000,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent className="-ml-2 md:-ml-4">
          {topLevelCategories.map((category) => (
            <CarouselItem
              key={category.id}
              className="pl-2 md:pl-4 basis-1/2 md:basis-1/3 lg:basis-1/6"
            >
              <Link href={`/categories/${category.slug}`}>
                <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm h-full cursor-pointer">
                  <CardContent className="p-3 sm:p-4 flex flex-col items-center justify-center text-center h-28 sm:h-32">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden mb-2 sm:mb-3 group-hover:scale-110 transition-transform duration-300">
                      {category.images && category.images.length > 0 ? (
                        <img
                          src={category.images[0]}
                          alt={category.name}
                          className="w-full h-full object-cover rounded-full"
                          onError={(e) => {
                            // Hide the image and show fallback
                            const img = e.currentTarget as HTMLImageElement;
                            const fallback =
                              img.nextElementSibling as HTMLElement;
                            if (img && fallback) {
                              img.style.display = "none";
                              fallback.style.display = "flex";
                            }
                          }}
                        />
                      ) : null}
                      <div
                        className={`w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/20 rounded-full items-center justify-center ${
                          category.images && category.images.length > 0
                            ? "hidden"
                            : "flex"
                        }`}
                      >
                        <div className="w-6 h-6 bg-primary rounded-full"></div>
                      </div>
                    </div>
                    <h3 className="font-semibold text-xs sm:text-sm text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-2">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 line-clamp-1">
                        {category.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
}
