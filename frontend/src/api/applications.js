import { request } from "./client";

// { q: "sap", status: "", page: 1 } → "?q=sap&page=1"  (empty values are left out)
const toQueryString = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
  const qs = new URLSearchParams(clean).toString();
  return qs ? `?${qs}` : "";
};

export const applicationsApi = {
  list: (params) => request(`/applications${toQueryString(params)}`),
  get: (id) => request(`/applications/${id}`),
  create: (data) => request("/applications", { method: "POST", body: data }),
  update: (id, data) => request(`/applications/${id}`, { method: "PATCH", body: data }),
  remove: (id) => request(`/applications/${id}`, { method: "DELETE" }),
  board: () => request("/applications/board"),
  stats: () => request("/applications/stats"),
  move: (id, data) => request(`/applications/${id}/move`, { method: "PATCH", body: data }),
};