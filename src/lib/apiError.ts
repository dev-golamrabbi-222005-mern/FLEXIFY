import axios from "axios";

/**
 * Extracts a human-readable error message from an Axios/API error,
 * surfacing backend restriction messages (such as Demo Sandbox Mode notices).
 */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string; error?: string }>(err)) {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      fallback
    );
  }
  return fallback;
}
