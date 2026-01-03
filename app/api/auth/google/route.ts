import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { access_token } = body;

    // Validation
    const errors: { [key: string]: string } = {};

    // Access token validation
    if (!access_token) {
      errors.access_token = "Access token is required";
    } else if (typeof access_token !== "string") {
      errors.access_token = "Access token must be a string";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors,
        },
        { status: 400 }
      );
    }

    // Forward to external API
    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          access_token,
        }),
        credentials: "include",
      });

      const result = await response.json();

      if (response.ok && result.status) {
        // Check if user needs email verification
        if (result.user && result.user.verify_status === "pending") {
          return NextResponse.json(
            {
              message: "Please verify your email before logging in",
              requires_verification: true,
              user: result.user,
            },
            { status: 403 }
          ); // Forbidden - requires verification
        }

        return NextResponse.json(result, { status: 200 });
      } else {
        return NextResponse.json(
          {
            message: result.message || "Google authentication failed",
          },
          { status: 400 }
        );
      }
    } catch (err) {
      return NextResponse.json(
        {
          message: "Unable to connect to authentication server",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      {
        message: "Invalid request body",
      },
      { status: 400 }
    );
  }
}
