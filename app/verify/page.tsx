"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function VerifyPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const initialOtpSentRef = useRef(false);
  const router = useRouter();
  const email =
    typeof window !== "undefined"
      ? localStorage.getItem("verificationEmail") || ""
      : "";

  const maskEmail = (email: string) => {
    if (!email) return "";
    const [localPart, domain] = email.split("@");
    if (localPart.length <= 3) return email;
    const visibleChars = localPart.slice(-3);
    const maskedChars = "*".repeat(localPart.length - 3);
    return `${maskedChars}${visibleChars}@${domain}`;
  };

  const maskedEmail = maskEmail(email);

  // Auto resend OTP when component mounts (only once)
  useEffect(() => {
    // Small delay to ensure component is fully mounted and prevent StrictMode double execution
    const timer = setTimeout(() => {
      if (email && !initialOtpSentRef.current) {
        initialOtpSentRef.current = true;
        console.log("Auto-sending OTP for email:", email);
        handleResend();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []); // Empty dependency array to run only once on mount

  // Countdown timer effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          otp: otpString,
          email,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (
          result.status ||
          (result.message === "OTP verified successfully" &&
            result.verify_status === "completed")
        ) {
          // Store auth token and user data
          if (result.token) {
            localStorage.setItem("authToken", result.token);
          }
          if (result.user) {
            localStorage.setItem("user", JSON.stringify(result.user));
          }

          // Store verification success status for all pages
          localStorage.setItem(
            "verificationStatus",
            JSON.stringify({
              type: "success",
              message: "Email verified successfully! Welcome to R4kie.",
              action: "You can now access all features of your account.",
              showOnAllPages: true,
            })
          );
          toast.success("OTP verified successfully!");
          setTimeout(() => router.push("/"), 1500); // Redirect to home after successful verification with delay for UX
        } else {
          // Store verification failure status for all pages
          localStorage.setItem(
            "verificationStatus",
            JSON.stringify({
              type: "error",
              message: result.message || "Verification failed",
              action: "Please check your OTP and try again.",
              showOnAllPages: true,
            })
          );
          setError(result.message || "Verification failed");
        }
      } else {
        // Store verification failure status for all pages
        localStorage.setItem(
          "verificationStatus",
          JSON.stringify({
            type: "error",
            message: "Verification failed. Please try again.",
            action: "Please check your OTP and try again.",
            showOnAllPages: true,
          })
        );
        setError("Verification failed. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("No email found for verification");
      return;
    }

    if (countdown > 0 || resendLoading) {
      return; // Prevent resending during countdown or if already loading
    }

    setResendLoading(true);
    console.log("Sending OTP resend request for:", email);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
        }),
      });

      const result = await response.json();
      console.log("OTP resend response:", response.status, result);

      if (response.ok && result.status) {
        toast.success("OTP resent successfully! Please check your email.");
        setCountdown(30); // Start 30-second countdown
      } else {
        toast.error(result.message || "Failed to resend OTP");
      }
    } catch (err) {
      console.error("OTP resend error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black px-4">
      <div className="w-full max-w-md space-y-4">
        <Button
          variant="ghost"
          onClick={() => router.push("/signup")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign Up
        </Button>
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Verify Your Email</CardTitle>
            <CardDescription>
              Enter the 6-digit code sent to <strong>{maskedEmail}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="otp" className="sr-only">
                  OTP Code
                </Label>
                <div className="flex justify-center gap-2">
                  {otp.map((digit, index) => (
                    <Input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-12 text-center text-lg font-semibold  focus:border-primary focus:ring-primary"
                      required
                    />
                  ))}
                </div>
              </div>

              {error && (
                <div className="text-sm text-red-600 text-center">{error}</div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading || otp.some((digit) => !digit)}
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              Did not receive the code?{" "}
              <button
                type="button"
                className="text-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleResend}
                disabled={resendLoading || countdown > 0}
              >
                {resendLoading
                  ? "Resending..."
                  : countdown > 0
                  ? `Resend in ${countdown}s`
                  : "Resend"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
