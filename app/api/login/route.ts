import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Validation
    const errors: { [key: string]: string } = {};

    // Email validation
    if (!email) {
      errors.email = 'Email is required';
    } else if (typeof email !== 'string') {
      errors.email = 'Email must be a string';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        errors.email = 'Email must be a valid email address';
      }
    }

    // Password validation
    if (!password) {
      errors.password = 'Password is required';
    } else if (typeof password !== 'string') {
      errors.password = 'Password must be a string';
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({
        message: 'Validation failed',
        errors,
      }, { status: 400 });
    }

    // Forward to external API
    try {
      const response = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
        credentials: 'include',
      });

      const result = await response.json();

      if (response.ok && result.status) {
        // Check if user needs email verification
        if (result.user && result.user.verify_status === 'pending') {
          return NextResponse.json({
            message: 'Please verify your email before logging in',
            requires_verification: true,
            user: result.user,
          }, { status: 403 }); // Forbidden - requires verification
        }

        return NextResponse.json(result, { status: 200 });
      } else {
        return NextResponse.json({
          message: result.message || 'Login failed',
        }, { status: 400 });
      }
    } catch (err) {
      return NextResponse.json({
        message: 'Unable to connect to authentication server',
      }, { status: 500 });
    }

  } catch (error) {
    return NextResponse.json({
      message: 'Invalid request body',
    }, { status: 400 });
  }
}
