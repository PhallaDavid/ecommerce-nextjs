"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Filter,
  SortAsc,
  Grid3X3,
  List,
  Search,
  SlidersHorizontal,
  ChevronDown,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ProductCard } from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/contexts/TranslationContext";

interface ProductListing {
  id: number;
  name: string;
  slug: string;
  price: string;
  sale_price?: string;
  images: string[];
  rating?: number;
  is_featured?: boolean;
  in_stock?: boolean;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  created_at: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  product_count?: number;
}

export default function ProductsPage() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");

  const [products, setProducts] = useState<ProductListing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Initialize filters from URL params
  useEffect(() => {
    if (categorySlug) {
      setSelectedCategories([categorySlug]);
    }
  }, [categorySlug]);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [selectedCategories, sortBy, currentPage, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/categories");
      if (response.ok) {
        const data = await response.json();
        const categoryData = data.categories?.data || data.data || data;
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        per_page: "12",
        sort: sortBy,
      });

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      if (selectedCategories.length > 0) {
        selectedCategories.forEach(category => {
          params.append("category[]", category);
        });
      }

      params.append("min_price", priceRange[0].toString());
      params.append("max_price", priceRange[1].toString());

      const response = await fetch(
        `http://127.0.0.1:8000/api/products?${params.toString()}`
      );

      if (response.ok) {
        const data = await response.json();
        const productData = data.products?.data || data.data || data;
        setProducts(Array.isArray(productData) ? productData : []);
        setTotalPages(data.products?.last_page || data.last_page || 1);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryToggle = (categorySlug: string) => {
    setSelectedCategories(prev =>
      prev.includes(categorySlug)
        ? prev.filter(c => c !== categorySlug)
        : [...prev, categorySlug]
    );
    setCurrentPage(1);
  };

  const handlePriceRangeChange = (value: number[]) => {
    setPriceRange([value[0], value[1]]);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 1000]);
    setSearchQuery("");
    setCurrentPage(1);
  };

  const activeFiltersCount =
    selectedCategories.length +
    (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6">
        <Link href="/" className="hover:text-foreground">{t("home")}</Link>
        <span>/</span>
        <span className="text-foreground">{t("products")}</span>
        {categorySlug && (
          <>
            <span>/</span>
            <span className="text-foreground capitalize">
              {categories.find(c => c.slug === categorySlug)?.name || categorySlug}
            </span>
          </>
        )}
      </nav>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <Card>
            <div className="flex flex-col space-y-1.5 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{t("clearFilters").replace("Clear", "Filters")}</h3>
                {activeFiltersCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="h-auto p-1 text-xs"
                  >
                    {t("clearFilters")}
                  </Button>
                )}
              </div>
            </div>
            <CardContent className="space-y-6">
              {/* Search */}
              <div className="space-y-2">
                <Label>{t("search")} {t("products")}</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <Label>{t("categories")}</Label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`category-${category.id}`}
                        checked={selectedCategories.includes(category.slug)}
                        onChange={() => handleCategoryToggle(category.slug)}
                        className="h-4 w-4"
                      />
                      <Label
                        htmlFor={`category-${category.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {category.name}
                        {category.product_count && (
                          <span className="text-muted-foreground ml-1">
                            ({category.product_count})
                          </span>
                        )}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-4">
                <Label>{t("sortBy")}</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="min-price" className="text-sm">Min:</Label>
                    <Input
                      id="min-price"
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      className="w-20"
                      min={0}
                      max={priceRange[1]}
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="max-price" className="text-sm">Max:</Label>
                    <Input
                      id="max-price"
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      className="w-20"
                      min={priceRange[0]}
                      max={1000}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header with Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
                {categorySlug
                  ? categories.find(c => c.slug === categorySlug)?.name || t("products")
                  : t("allProducts")
                }
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {loading ? t("loading") : `${products.length} ${t("productsFound")}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Mobile Filter Button */}
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <SlidersHorizontal className="h-4 w-4 mr-2" />
                    {t("clearFilters").replace("Clear ", "")}
                    {activeFiltersCount > 0 && (
                      <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <SheetHeader>
                    <SheetTitle>{t("clearFilters").replace("Clear ", "")}</SheetTitle>
                  </SheetHeader>
                  <div className="space-y-6 mt-6">
                    {/* Mobile Search */}
                    <div className="space-y-2">
                      <Label>{t("search")} {t("products")}</Label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search products..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    {/* Mobile Categories */}
                    <div className="space-y-2">
                      <Label>{t("categories")}</Label>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {categories.map((category) => (
                          <div key={category.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={`mobile-category-${category.id}`}
                              checked={selectedCategories.includes(category.slug)}
                              onChange={() => handleCategoryToggle(category.slug)}
                              className="h-4 w-4"
                            />
                            <Label
                              htmlFor={`mobile-category-${category.id}`}
                              className="text-sm cursor-pointer"
                            >
                              {category.name}
                              {category.product_count && (
                                <span className="text-muted-foreground ml-1">
                                  ({category.product_count})
                                </span>
                              )}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mobile Price Range */}
                    <div className="space-y-4">
                      <Label>{t("sortBy")}</Label>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="mobile-min-price" className="text-sm">Min:</Label>
                          <Input
                            id="mobile-min-price"
                            type="number"
                            value={priceRange[0]}
                            onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                            className="w-20"
                            min={0}
                            max={priceRange[1]}
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="mobile-max-price" className="text-sm">Max:</Label>
                          <Input
                            id="mobile-max-price"
                            type="number"
                            value={priceRange[1]}
                            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                            className="w-20"
                            min={priceRange[0]}
                            max={1000}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>${priceRange[0]}</span>
                        <span>${priceRange[1]}</span>
                      </div>
                    </div>

                    <Button onClick={() => setShowFilters(false)} className="w-full">
                      {t("submit")}
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort Dropdown */}
              <div className="flex items-center space-x-2 w-48">
                <SortAsc className="h-4 w-4" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="newest">{t("newestFirst")}</option>
                  <option value="price_low">{t("priceLowToHigh")}</option>
                  <option value="price_high">{t("priceHighToLow")}</option>
                  <option value="name">{t("nameAZ")}</option>
                  <option value="rating">{t("highestRated")}</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-4 sm:mb-6">
              <span className="text-xs sm:text-sm text-muted-foreground">{t("activeFilters")}</span>
              {selectedCategories.map((categorySlug) => {
                const category = categories.find(c => c.slug === categorySlug);
                return (
                  <Badge key={categorySlug} variant="secondary" className="flex items-center gap-1">
                    {category?.name || categorySlug}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => handleCategoryToggle(categorySlug)}
                    />
                  </Badge>
                );
              })}
              {(priceRange[0] > 0 || priceRange[1] < 1000) && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  ${priceRange[0]} - ${priceRange[1]}
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => setPriceRange([0, 1000])}
                  />
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  "{searchQuery}"
                  <X
                    className="h-3 w-3 cursor-pointer"
                    onClick={() => setSearchQuery("")}
                  />
                </Badge>
              )}
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="aspect-square w-full mb-4" />
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-6 w-1/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className={`grid gap-6 ${
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            }`}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    price: Number(product.price),
                    sale_price: product.sale_price ? Number(product.sale_price) : undefined,
                  }}
                  showNewBadge={new Date(product.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Search className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold mb-2">{t("noProductsFound")}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                {t("tryAdjusting")}
              </p>
              <Button onClick={clearFilters} className="text-sm sm:text-base">{t("clearFilters")}</Button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-8">
              <Button
                variant="outline"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNumber = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <Button
                      key={pageNumber}
                      variant={currentPage === pageNumber ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNumber)}
                      className="w-10 h-10"
                    >
                      {pageNumber}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
