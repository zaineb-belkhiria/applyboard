// An error that keeps the HTTP status and the list of field errors from the API
export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors; // [{ field, message }] sent by validate()
  }
}

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

export async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include", // send the cookie
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running?", 0);
  }

  const data = await res.json().catch(() => ({})); // empty body → {}

  if (!res.ok) {
    throw new ApiError(data.message || `Error ${res.status}`, res.status, data.errors);
  }
  return data;
}