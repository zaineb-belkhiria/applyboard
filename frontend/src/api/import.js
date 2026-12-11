import { request } from "./client";

// POST /api/import { url } → { draft: { company, position, … }, found: "jobposting" | "meta" }
export const importApi = {
  fromUrl: (url) => request("/import", { method: "POST", body: { url } }),
};