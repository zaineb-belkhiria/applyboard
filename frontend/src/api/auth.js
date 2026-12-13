import { request } from "./client";

// One small function per route, so pages never write URLs
export const authApi = {
  signup: (data) => request("/auth/signup", { method: "POST", body: data }),
  login: (data) => request("/auth/login", { method: "POST", body: data }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  demo: () => request("/auth/demo", { method: "POST" }), // a fresh demo account, full of data
};