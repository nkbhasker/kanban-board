import { SIGNIN_PATH } from "@/constants";

export async function fetchWithAuth<T = any>(
  input: RequestInfo,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(input, init);

  if (response.status === 401) {
    if (window.location.pathname !== SIGNIN_PATH) {
      window.location.replace(SIGNIN_PATH);
    }
    throw new ApiError("Unauthorized", response.status);
  }
  if (!response.ok) {
    let message = "Something went wrong";
    let errorCode = undefined;

    try {
      const data = await response.json();

      message = data.error || "Something went wrong";
      errorCode = data.errorCode;
    } catch {
      message = await response.text();
    }
    throw new ApiError(message, response.status, errorCode);
  }

  return response.json();
}

export class ApiError extends Error {
  errorCode?: string;
  status: number;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = "ApiError";
    this.errorCode = errorCode;
    this.status = status;
  }
}
