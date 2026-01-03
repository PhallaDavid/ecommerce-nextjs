import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { status: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    // Call backend to resend OTP
    const response = await fetch('http://127.0.0.1:8000/api/send-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
      }),
    });

    const result = await response.json();

    if (response.ok && result.status) {
      return NextResponse.json({
        status: true,
        message: 'OTP resent successfully',
      });
    } else {
      return NextResponse.json(
        { status: false, message: result.message || 'Failed to resend OTP' },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error('Resend OTP error:', error);
    return NextResponse.json(
      { status: false, message: 'Network error. Please try again.' },
      { status: 500 }
    );
  }
}
