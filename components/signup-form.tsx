"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GalleryVerticalEnd, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

declare global {
  interface Window {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleAuthResponse) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}

interface GoogleAuthResponse {
  access_token?: string;
  error?: string;
}

export function SignupForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const passwordsMatch =
    password && confirmPassword && password === confirmPassword;
  const passwordsDoNotMatch =
    password && confirmPassword && password !== confirmPassword;

  useEffect(() => {
    // Initialize Google OAuth client
    const initializeGoogleAuth = () => {
      if (typeof window !== "undefined" && window.google) {
        window.google.accounts.oauth2.initTokenClient({
          client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
          scope: "openid email profile",
          callback: async (response: GoogleAuthResponse) => {
            if (response.access_token) {
              await handleGoogleLogin(response.access_token);
            } else {
              toast.error("Google authentication failed");
            }
          },
        });
      }
    };

    // Load Google script if not loaded
    if (typeof window !== "undefined" && !window.google) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.onload = initializeGoogleAuth;
      document.head.appendChild(script);
    } else {
      initializeGoogleAuth();
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const password_confirmation = formData.get("confirm-password") as string;

    if (password !== password_confirmation) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          password_confirmation,
        }),
        credentials: "include",
      });

      const result = await response.json();

      if (response.ok && result.status) {
        // Store email for OTP verification
        localStorage.setItem("verificationEmail", email);
        // Store registration success status for all pages
        localStorage.setItem(
          "registrationStatus",
          JSON.stringify({
            type: "success",
            message:
              "Account created successfully! Please check your email for verification.",
            action: "We've sent a verification code to your email.",
            showOnAllPages: true,
          })
        );
        toast.success(
          "Account created successfully! Please check your email for verification."
        );
        router.push("/verify");
      } else {
        // Store registration failure status for all pages
        localStorage.setItem(
          "registrationStatus",
          JSON.stringify({
            type: "error",
            message: result.message || "Registration failed",
            action:
              "Please try again or contact support if the problem persists.",
            showOnAllPages: true,
          })
        );
        toast.error(result.message || "Registration failed");
      }
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (accessToken: string) => {
    setGoogleLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          access_token: accessToken,
        }),
      });

      const result = await response.json();

      if (response.ok && result.status) {
        // Check verify_status
        if (result.user && result.user.verify_status === "pending") {
          localStorage.setItem("verificationEmail", result.user.email);
          toast.info("Please verify your email before logging in.");
          router.push("/verify");
        } else {
          // Store token and user to localStorage
          localStorage.setItem("token", result.token);
          localStorage.setItem("user", JSON.stringify(result.user));

          // Store login success status for all pages
          localStorage.setItem(
            "loginStatus",
            JSON.stringify({
              type: "success",
              message: "Login successful!",
              action: "Welcome back to R4kie.",
              showOnAllPages: true,
            })
          );

          // Dispatch custom event to notify other components
          window.dispatchEvent(
            new CustomEvent("userLogin", { detail: result.user })
          );

          toast.success("Login successful!");
          router.push("/");
        }
      } else {
        toast.error(result.message || "Google authentication failed");
      }
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleClick = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      toast.error(
        "Google authentication not configured. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID environment variable."
      );
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.google &&
      window.google.accounts &&
      window.google.accounts.oauth2
    ) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        callback: async (response: GoogleAuthResponse) => {
          if (response.access_token) {
            await handleGoogleLogin(response.access_token);
          } else {
            toast.error("Google authentication failed");
          }
        },
      });
      client.requestAccessToken();
    } else {
      toast.error("Google authentication not available");
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={handleSubmit}>
        <div className={cn("flex flex-col gap-6", className)} {...props}>
          <div className="flex flex-col items-center gap-2">
            <a
              href="#"
              className="flex flex-col items-center gap-2 font-medium"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-md">
                <GalleryVerticalEnd className="size-6" />
              </div>
              <span className="sr-only">Acme Inc.</span>
            </a>
            <h1 className="text-xl font-bold">Create Account</h1>
            <div className="text-center text-sm">
              Already have an account?{" "}
              <Link href="/signin" className="underline underline-offset-4">
                Sign in
              </Link>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  <span className="sr-only">
                    {showPassword ? "Hide password" : "Show password"}
                  </span>
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  name="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={
                    passwordsDoNotMatch
                      ? "border-red-500"
                      : passwordsMatch
                      ? "border-green-500"
                      : ""
                  }
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  <span className="sr-only">
                    {showConfirmPassword ? "Hide password" : "Show password"}
                  </span>
                </Button>
              </div>
              {passwordsMatch && (
                <p className="text-sm text-green-600">Passwords match ✓</p>
              )}
              {passwordsDoNotMatch && (
                <p className="text-sm text-red-600">Passwords do not match</p>
              )}
            </div>
            {error && (
              <div className="text-sm text-red-600 text-center">{error}</div>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={loading || !!passwordsDoNotMatch}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>
          </div>
          <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
            <span className="relative z-10 bg-background px-2 text-muted-foreground">
              Or
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleClick}
            disabled={googleLoading}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path
                d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                fill="currentColor"
              />
            </svg>
            {googleLoading ? "Signing up..." : "Continue with Google"}
          </Button>
        </div>
      </form>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary  ">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </div>
    </div>
  );
}
