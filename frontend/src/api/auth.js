const API_URL = "http://127.0.0.1:8000";

export async function registerUser({ name, email, password }) {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Registration failed");
  }
  return data;
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Login failed");
  }

  localStorage.setItem("algomentor_user", JSON.stringify(data.user));
  return data;
}

export function logoutUser() {
  localStorage.removeItem("algomentor_user");
}

export function getStoredUser() {
  const raw = localStorage.getItem("algomentor_user");
  return raw ? JSON.parse(raw) : null;
}