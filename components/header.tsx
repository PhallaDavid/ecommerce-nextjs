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
} from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { Switch } from "@/components/ui/switch";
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
import { cn } from "@/lib/utils";
import { RegistrationStatus } from "@/components/registration-status";

export function Header() {
  const { setTheme, theme } = useTheme();
  const router = useRouter();
  const [language, setLanguage] = React.useState("en");
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = React.useState(false);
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

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* First Row */}
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-bold">R4kie</span>
            </Link>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-2">
            {/* Dark Mode Toggle */}
            <HoverCard>
              <HoverCardTrigger asChild>
                <div className="flex items-center space-x-2">
                  {mounted && (
                    <Switch
                      checked={theme === "dark"}
                      onCheckedChange={(checked) =>
                        setTheme(checked ? "dark" : "light")
                      }
                    />
                  )}
                </div>
              </HoverCardTrigger>
              <HoverCardContent>
                {theme === "dark" ? "On" : "Off"}
              </HoverCardContent>
            </HoverCard>

            {/* Language Switch */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden md:flex">
                  <Languages className="h-4 w-4 mr-2" />
                  {language === "en" ? "EN" : "KH"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setLanguage("en")}>
                  English
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage("kh")}>
                  ខ្មែរ (Khmer)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Search Icon */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchDialogOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Cart Icon */}
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <ShoppingCart className="h-5 w-5" />
            </Button>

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
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild className="hidden md:flex">
                <Link href="/signin">Sign In</Link>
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
        <div className="hidden md:flex h-12 items-center justify-center ">
          {/* Desktop Navigation */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/" className={navigationMenuTriggerStyle()}>
                    Home
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Product</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                    <li className="row-span-3">
                      <NavigationMenuLink asChild>
                        <Link
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-muted/50 to-muted p-6 no-underline outline-none focus:shadow-md"
                          href="/"
                        >
                          <div className="mb-2 mt-4 text-lg font-medium">
                            All Products
                          </div>
                          <p className="text-sm leading-tight text-muted-foreground">
                            Browse our complete collection of products.
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </li>
                    <ListItem href="/products" title="Browse Products">
                      Explore all available products
                    </ListItem>
                    <ListItem href="/categories" title="Categories">
                      Shop by category
                    </ListItem>
                    <ListItem href="/new-arrivals" title="New Arrivals">
                      Latest products added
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
                    Category
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/new-arrival"
                    className={navigationMenuTriggerStyle()}
                  >
                    New Arrival
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/about" className={navigationMenuTriggerStyle()}>
                    About Us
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
                  <span className="text-lg font-semibold">Menu</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                  <ul className="space-y-4">
                    <li>
                      <Link
                        href="/"
                        className="block py-2 px-4 rounded-md hover:bg-accent"
                        onClick={() => setSidebarOpen(false)}
                      >
                        Home
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/products"
                        className="block py-2 px-4 rounded-md hover:bg-accent"
                        onClick={() => setSidebarOpen(false)}
                      >
                        Products
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/category"
                        className="block py-2 px-4 rounded-md hover:bg-accent"
                        onClick={() => setSidebarOpen(false)}
                      >
                        Category
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/new-arrival"
                        className="block py-2 px-4 rounded-md hover:bg-accent"
                        onClick={() => setSidebarOpen(false)}
                      >
                        New Arrival
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/about"
                        className="block py-2 px-4 rounded-md hover:bg-accent"
                        onClick={() => setSidebarOpen(false)}
                      >
                        About Us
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
                        {language === "en" ? "English" : "ខ្មែរ"}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setLanguage("en")}>
                        English
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setLanguage("kh")}>
                        ខ្មែរ (Khmer)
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
                        Log Out
                      </Button>
                    </div>
                  ) : (
                    <Button asChild className="w-full">
                      <Link
                        href="/signin"
                        onClick={() => setSidebarOpen(false)}
                      >
                        Sign In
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
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t">
        <Menubar className="flex justify-around h-16">
          <MenubarMenu>
            <Link href="/" className="flex flex-col items-center justify-center p-2">
              <svg className={`h-6 w-6 ${pathname === "/" ? "text-primary" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className={`text-xs mt-1 ${pathname === "/" ? "text-primary" : ""}`}>Home</span>
            </Link>
          </MenubarMenu>
          <MenubarMenu>
            <Link href="/cart" className="flex flex-col items-center justify-center p-2">
              <ShoppingCart className={`h-6 w-6 ${pathname === "/cart" ? "text-primary" : ""}`} />
              <span className={`text-xs mt-1 ${pathname === "/cart" ? "text-primary" : ""}`}>Cart</span>
            </Link>
          </MenubarMenu>
          <MenubarMenu>
            <Link href="/profile" className="flex flex-col items-center justify-center p-2">
              <User className={`h-6 w-6 ${pathname === "/profile" ? "text-primary" : ""}`} />
              <span className={`text-xs mt-1 ${pathname === "/profile" ? "text-primary" : ""}`}>Profile</span>
            </Link>
          </MenubarMenu>
        </Menubar>
      </div>

      {/* Search Dialog */}
      <Dialog open={searchDialogOpen} onOpenChange={setSearchDialogOpen}>
        <DialogContent className="w-screen h-screen max-w-none max-h-none animate-in slide-in-from-bottom-4 fade-in duration-300">
          <DialogHeader>
            <DialogTitle>Search</DialogTitle>
            <DialogDescription>
              Search for products, categories, or anything.
            </DialogDescription>
            <div className="flex space-x-2">
              <Input placeholder="Search..." />
              <Button>Search</Button>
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
