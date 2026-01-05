"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Moon,
  Sun,
  Languages,
  ShoppingCart,
  Bell,
  X,
  User,
  LogOut,
  Search,
  Heart,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/components/ui/menubar";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { RegistrationStatus } from "@/components/registration-status";
import { useTranslation } from "@/contexts/TranslationContext";
import { Language } from "@/lib/translations";

export function Header() {
  const { setTheme, theme } = useTheme();
  const router = useRouter();
  const { language, setLanguage, t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = React.useState(false);
  const [cartSheetOpen, setCartSheetOpen] = React.useState(false);
  const [cartItems, setCartItems] = React.useState<any[]>([]);
  const [cartLoading, setCartLoading] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [user, setUser] = React.useState<{
    id: number;
    name: string;
    email: string;
    verify_status: string;
  } | null>(null);

  React.useEffect(() => {
    setMounted(true);
    // Check if user is logged in
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Listen for login events
    const handleUserLogin = (event: CustomEvent) => {
      setUser(event.detail);
    };

    const handleLogoutEvent = () => {
      setUser(null);
    };

    window.addEventListener("userLogin", handleUserLogin as EventListener);
    window.addEventListener("userLogout", handleLogoutEvent);

    return () => {
      window.removeEventListener("userLogin", handleUserLogin as EventListener);
      window.removeEventListener("userLogout", handleLogoutEvent);
    };
  }, []);

  // Listen for language changes
  React.useEffect(() => {
    const handleLanguageChange = (event: CustomEvent) => {
      // Language is managed by context, no need to update here
    };
    window.addEventListener(
      "languageChange",
      handleLanguageChange as EventListener
    );
    return () => {
      window.removeEventListener(
        "languageChange",
        handleLanguageChange as EventListener
      );
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("loginStatus");
    setUser(null);
    // Dispatch logout event
    window.dispatchEvent(new CustomEvent("userLogout"));
    router.push("/");
  };

  const pathname = usePathname();

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const fetchCartItems = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setCartLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCartItems(Array.isArray(data) ? data : data.cart || []);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
    } finally {
      setCartLoading(false);
    }
  };

  const removeFromCart = async (productId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${productId}/cart`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        // Refresh cart items
        fetchCartItems();
      }
    } catch (error) {
      console.error("Error removing from cart:", error);
    }
  };

  const updateCartQuantity = async (productId: number, newQuantity: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      if (newQuantity <= 0) {
        // If quantity is 0 or less, remove the item
        await removeFromCart(productId);
        return;
      }

      // First remove the existing item
      await fetch(`http://127.0.0.1:8000/api/products/${productId}/cart`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Then add it back with new quantity
      const response = await fetch(
        `http://127.0.0.1:8000/api/products/${productId}/cart`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            quantity: newQuantity,
          }),
        }
      );

      if (response.ok) {
        // Refresh cart items
        fetchCartItems();
      }
    } catch (error) {
      console.error("Error updating cart quantity:", error);
    }
  };

  // Fetch cart items when sheet opens
  React.useEffect(() => {
    if (cartSheetOpen && user) {
      fetchCartItems();
    }
  }, [cartSheetOpen, user]);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* First Row */}
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-base sm:text-lg md:text-xl font-bold">
                R4kie
              </span>
            </Link>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2">
            {/* Dark Mode Toggle - Circular button, fixed size */}
            <HoverCard>
              <HoverCardTrigger asChild>
                {mounted && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-lg"
                    onClick={() =>
                      setTheme(theme === "dark" ? "light" : "dark")
                    }
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </HoverCardTrigger>
              <HoverCardContent>
                {theme === "dark" ? t("darkModeOn") : t("darkModeOff")}
              </HoverCardContent>
            </HoverCard>

            {/* Language Switch */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden md:flex text-xs sm:text-sm"
                >
                  <Languages className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  {language === "en" ? "EN" : language === "kh" ? "KH" : "ZH"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("en" as Language)}>
                  {t("english")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("kh" as Language)}>
                  {t("khmer")} (ខ្មែរ)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("zh" as Language)}>
                  {t("chinese")} (中文)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Search Icon */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchDialogOpen(true)}
              className="h-9 w-9 sm:h-10 sm:w-10"
            >
              <Search className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>

            {/* Favorites Icon */}
            <Button
              variant="ghost"
              size="sm"
              className="hidden md:flex h-9 w-9 sm:h-10 sm:w-10"
              onClick={() => {
                if (user) {
                  router.push("/favorites");
                } else {
                  router.push("/signin");
                }
              }}
            >
              <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>

            {/* Cart Icon */}
            <button
              onClick={() => setCartSheetOpen(true)}
              className="relative inline-flex items-center justify-center rounded-md text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background hover:bg-accent hover:text-accent-foreground h-9 w-9 sm:h-10 sm:w-10 hidden md:flex"
              aria-label="Open shopping cart"
            >
              <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
              {cartItems.length > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-4 w-4 sm:h-5 sm:w-5 flex items-center justify-center p-0 text-[10px] sm:text-xs font-bold min-w-[16px] sm:min-w-[20px]"
                >
                  {cartItems.reduce(
                    (total: number, item: any) => total + item.quantity,
                    0
                  )}
                </Badge>
              )}
            </button>
            <Sheet open={cartSheetOpen} onOpenChange={setCartSheetOpen}>
              <SheetContent className="w-[90vw] sm:w-[400px] md:w-[540px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center justify-between text-base sm:text-lg md:text-xl">
                    <span>{t("shoppingCart")}</span>
                    {/* {cartItems.length > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          {cartItems.length}
                        </Badge>
                      )} */}
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col h-full">
                  {cartLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-muted-foreground">{t("loading")}</p>
                      </div>
                    </div>
                  ) : cartItems.length > 0 ? (
                    <>
                      {/* Cart Items */}
                      <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4">
                        {cartItems.map((item: any) => (
                          <div
                            key={item.id}
                            className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 border rounded-lg "
                          >
                            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0">
                              {item.product?.images?.[0] ? (
                                <img
                                  src={item.product.images[0]}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <ShoppingCart className="h-8 w-8 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1 sm:space-y-2">
                              <h4 className="font-semibold text-xs sm:text-sm truncate">
                                {item.product?.name || "Product"}
                              </h4>
                              <p className="text-xs sm:text-sm font-bold text-primary">
                                $
                                {Number(
                                  item.product?.sale_price ||
                                    item.product?.price ||
                                    0
                                ).toFixed(2)}{" "}
                                {t("each")}
                              </p>

                              {/* Quantity Controls */}
                              <div className="flex items-center space-x-3">
                                <div className="flex items-center space-x-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product_id,
                                        item.quantity - 1
                                      )
                                    }
                                    disabled={item.quantity <= 1}
                                    className="h-8 w-8 p-0"
                                  >
                                    -
                                  </Button>
                                  <span className="w-8 text-center font-medium text-sm">
                                    {item.quantity}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      updateCartQuantity(
                                        item.product_id,
                                        item.quantity + 1
                                      )
                                    }
                                    className="h-8 w-8 p-0"
                                  >
                                    +
                                  </Button>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    removeFromCart(item.product_id)
                                  }
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Cart Total */}
                      <div className="border-t pt-3 sm:pt-4 space-y-3 sm:space-y-4">
                        <div className="flex justify-between items-center text-base sm:text-lg font-semibold">
                          <span>{t("total")}:</span>
                          <span className="text-primary">
                            $
                            {cartItems
                              .reduce((total: number, item: any) => {
                                const price =
                                  item.product?.sale_price ||
                                  item.product?.price ||
                                  0;
                                return total + price * item.quantity;
                              }, 0)
                              .toFixed(2)}
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2">
                          <Button
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => {
                              setCartSheetOpen(false);
                              router.push("/checkout");
                            }}
                          >
                            {t("proceedToCheckout")}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => setCartSheetOpen(false)}
                          >
                            {t("continueShopping")}
                          </Button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center py-6 sm:py-8 text-muted-foreground">
                        <ShoppingCart className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                        <p className="text-base sm:text-lg font-medium mb-2">
                          {t("cartEmpty")}
                        </p>
                        <p className="text-xs sm:text-sm">
                          {t("cartEmptyMessage")}
                        </p>
                        <Button
                          className="mt-4"
                          onClick={() => {
                            setCartSheetOpen(false);
                            window.location.href = "/";
                          }}
                        >
                          {t("continueShopping")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* Notification Icon */}
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <Bell className="h-5 w-5" />
            </Button>

            {/* User Avatar or Sign In Button */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full hidden md:flex"
                  >
                    <div className="flex h-8 w-8 p-4 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                      {getUserInitials(user.name)}
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem className="flex flex-col items-start">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {user.email}
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/orders">
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      <span>{t("orderHistory")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" />
                      <span>{t("myProfile")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t("signOut")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild className="hidden md:flex">
                <Link href="/signin">{t("signIn")}</Link>
              </Button>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </Button>
          </div>
        </div>

        {/* Second Row */}
        <div className="hidden md:flex h-12 items-center justify-start border-t">
          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/"
                    className={`${navigationMenuTriggerStyle()} text-sm lg:text-base`}
                  >
                    {t("home")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>{t("products")}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                    <li className="row-span-3">
                      <NavigationMenuLink asChild>
                        <Link
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                          href="/"
                        >
                          <div className="mb-2 mt-4 text-lg font-medium">
                            {t("allProducts")}
                          </div>
                          <p className="text-sm leading-tight text-muted-foreground">
                            {t("browseProducts")}
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <ListItem href="/products" title={t("browseProducts")}>
                      {t("exploreAllProducts")}
                    </ListItem>
                    <ListItem href="/category" title={t("categories")}>
                      {t("shopByCategory")}
                    </ListItem>
                    <ListItem href="/new-arrival" title={t("newArrivals")}>
                      {t("latestProducts")}
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/category"
                    className={navigationMenuTriggerStyle()}
                  >
                    {t("category")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/new-arrival"
                    className={navigationMenuTriggerStyle()}
                  >
                    {t("newArrival")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/faq" className={navigationMenuTriggerStyle()}>
                    {t("faq")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/about" className={navigationMenuTriggerStyle()}>
                    {t("about")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-40 bg-black/50 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Sidebar */}
            <div className="fixed right-0 top-0 z-50 h-full w-full bg-white dark:bg-gray-900 border-l shadow-lg transform transition-transform duration-300 ease-in-out md:hidden">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                  <span className="text-base sm:text-lg font-semibold">
                    {t("menu")}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarOpen(false)}
                    className="h-9 w-9 sm:h-10 sm:w-10"
                  >
                    <X className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                  <ul className="space-y-2 sm:space-y-4">
                    <li>
                      <Link
                        href="/"
                        className="block py-2.5 sm:py-3 px-4 rounded-md hover:bg-accent text-sm sm:text-base transition-colors"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("home")}
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/products"
                        className="block py-2.5 sm:py-3 px-4 rounded-md hover:bg-accent text-sm sm:text-base transition-colors"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("products")}
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/category"
                        className="block py-2.5 sm:py-3 px-4 rounded-md hover:bg-accent text-sm sm:text-base transition-colors"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("category")}
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/new-arrival"
                        className="block py-2.5 sm:py-3 px-4 rounded-md hover:bg-accent text-sm sm:text-base transition-colors"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("newArrival")}
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/about"
                        className="block py-2.5 sm:py-3 px-4 rounded-md hover:bg-accent text-sm sm:text-base transition-colors"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("about")}
                      </Link>
                    </li>
                  </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t pb-18 space-y-4">
                  {/* Language Switch */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full">
                        <Languages className="h-4 w-4 mr-2" />
                        {language === "en"
                          ? t("english")
                          : language === "kh"
                          ? t("khmer")
                          : t("chinese")}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => setLanguage("en" as Language)}
                      >
                        {t("english")}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setLanguage("kh" as Language)}
                      >
                        {t("khmer")} (ខ្មែរ)
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setLanguage("zh" as Language)}
                      >
                        {t("chinese")} (中文)
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* User Info or Sign In Button */}
                  {user ? (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3 p-3  rounded-md">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                          {getUserInitials(user.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {user.email}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          handleLogout();
                          setSidebarOpen(false);
                        }}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        {t("signOut")}
                      </Button>
                    </div>
                  ) : (
                    <Button asChild className="w-full">
                      <Link
                        href="/signin"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {t("signIn")}
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t safe-area-bottom">
        <Menubar className="flex justify-around h-16 sm:h-18">
          <MenubarMenu>
            <Link
              href="/"
              className="flex flex-col items-center justify-center p-2 min-h-[44px] min-w-[44px]"
            >
              <svg
                className={`h-5 w-5 sm:h-6 sm:w-6 ${
                  pathname === "/" ? "text-primary" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              <span
                className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${
                  pathname === "/" ? "text-primary font-medium" : ""
                }`}
              >
                {t("home")}
              </span>
            </Link>
          </MenubarMenu>
          <MenubarMenu>
            <Link
              href="/cart"
              className="flex flex-col items-center justify-center p-2 min-h-[44px] min-w-[44px]"
            >
              <ShoppingCart
                className={`h-5 w-5 sm:h-6 sm:w-6 ${
                  pathname === "/cart" ? "text-primary" : ""
                }`}
              />
              <span
                className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${
                  pathname === "/cart" ? "text-primary" : ""
                }`}
              >
                {t("cart")}
              </span>
            </Link>
          </MenubarMenu>
          <MenubarMenu>
            <Link
              href="/profile"
              className="flex flex-col items-center justify-center p-2 min-h-[44px] min-w-[44px]"
            >
              <User
                className={`h-5 w-5 sm:h-6 sm:w-6 ${
                  pathname === "/profile" ? "text-primary" : ""
                }`}
              />
              <span
                className={`text-[10px] sm:text-xs mt-0.5 sm:mt-1 ${
                  pathname === "/profile" ? "text-primary" : ""
                }`}
              >
                {t("profile")}
              </span>
            </Link>
          </MenubarMenu>
        </Menubar>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchDialogOpen} onOpenChange={setSearchDialogOpen}>
        <DialogContent className="w-[90vw] sm:w-full max-w-md animate-in slide-in-from-bottom-4 fade-in duration-300">
          <DialogHeader>
            <DialogTitle className="text-lg sm:text-xl">
              {t("search")}
            </DialogTitle>
            <DialogDescription className="text-sm sm:text-base">
              {t("searchDescription")}
            </DialogDescription>
            <div className="flex flex-col sm:flex-row gap-2 mt-4">
              <Input
                placeholder={t("searchPlaceholder")}
                className="text-sm sm:text-base h-10 sm:h-11"
              />
              <Button className="h-10 sm:h-11 text-sm sm:text-base">
                {t("search")}
              </Button>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Registration Status Messages */}
      <RegistrationStatus />
    </header>
  );
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";
