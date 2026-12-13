import { request } from "./client";

export const aiApi = {
  // Job ad text → { draft, found: "ai" }  (nothing saved)
  extract: (text) => request("/ai/extract", { method: "POST", body: { text } }),
  // → { application } with .analysis / .coverLetter saved on it
  analyze: (id) => request(`/applications/${id}/analyze`, { method: "POST" }),
  coverLetter: (id, language) => request(`/applications/${id}/cover-letter`, { method: "POST", body: { language } }),
  // Any text → { text } in "en" | "fr" | "de"  (nothing saved)
  translate: (text, to) => request("/ai/translate", { method: "POST", body: { text, to } }),
  // CV → skills grouped by category / honest review   (both saved on the profile → { profile })
  extractSkills: () => request("/ai/cv/skills", { method: "POST" }),
  reviewCv: () => request("/ai/cv/review", { method: "POST" }),
  // Job ad → documents ADDED to the checklist → { application, added }
  suggestDocs: (id) => request(`/applications/${id}/checklist/suggest`, { method: "POST" }),
};

export const profileApi = {
  get: () => request("/profile"), // → { profile }
  update: (changes) => request("/profile", { method: "PATCH", body: changes }), // any profile field(s) → { profile }
};
