import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

import {
  SESSION_KEY,
  API_LOGIN_PATH,
  API_LOGOUT_PATH,
} from "@/constants";
import { User } from "@/types/user";


export async function GET(request: NextRequest) {
  return handleRequest(request, "GET");
}

export async function POST(request: NextRequest) {
  return handleRequest(request, "POST");
}

export async function PUT(request: NextRequest) {
  return handleRequest(request, "PUT");
}

export async function DELETE(request: NextRequest) {
  return handleRequest(request, "DELETE");
}

export async function PATCH(request: NextRequest) {
  return handleRequest(request, "PATCH");
}

async function handleRequest(request: NextRequest, method: string) {
  const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:8000";
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_KEY)?.value;
  const path = request.nextUrl.pathname;
  const url = new URL(path, API_BASE_URL);

  // Add query parameters if any
  request.nextUrl.searchParams.forEach((value, key) => {
    url.searchParams.append(key, value);
  });
  if (path === API_LOGOUT_PATH) {
    // Clear the session cookie
    cookieStore.delete(SESSION_KEY);

    return NextResponse.json({
      success: true,
      message: 'Logged out successfully'
    }, { status: 200 });
  }

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...(method !== "GET" &&
        method !== "HEAD" && { body: await request.text() }),
    });
    const responseData = await response.json();
    if (path === API_LOGIN_PATH && response.ok) {
      const data: { token: string; user: User } = responseData.data;
      cookieStore.set(SESSION_KEY, data.token, {
        httpOnly: true,
        secure: true,
        path: "/",
        sameSite: "lax",
      });

    }

    if (response.status === 401) {
      cookieStore.delete(SESSION_KEY);
    }

    return NextResponse.json(responseData, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch data from API",
      },
      { status: 500 },
    );
  }
}
