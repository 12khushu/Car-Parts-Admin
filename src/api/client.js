const BASE_URL = "http://localhost:4000";

let onUnauthorized = null;
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({}));

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (onUnauthorized) onUnauthorized();
    throw body.error || { message: "Session expired. Please log in again." };
  }

  if (!res.ok) {
    throw body.error || { message: "Something went wrong. Please try again." };
  }

  return body;
}