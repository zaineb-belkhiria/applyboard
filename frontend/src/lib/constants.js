// Same values as the backend (backend/src/constants/applications.js), plus labels and colours.
// Each badge works in light AND dark mode (soft background + readable text).
export const STATUSES = [
  { value: "wishlist", label: "Wishlist", dot: "bg-slate-400", badge: "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300" },
  { value: "applied", label: "Applied", dot: "bg-sky-500", badge: "bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300" },
  { value: "interview", label: "Interview", dot: "bg-amber-500", badge: "bg-amber-500/10 text-amber-800 ring-amber-500/25 dark:text-amber-300" },
  { value: "offer", label: "Offer", dot: "bg-emerald-500", badge: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300" },
  { value: "rejected", label: "Rejected", dot: "bg-rose-500", badge: "bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300" },
];

export const TYPES = [
  { value: "internship", label: "Internship" },
  { value: "working-student", label: "Part-time / student job" },
  { value: "job", label: "Job" },
  { value: "thesis", label: "Thesis" },
];

export const statusInfo = (value) => STATUSES.find((s) => s.value === value) ?? STATUSES[0];
export const typeLabel = (value) => TYPES.find((t) => t.value === value)?.label ?? value;

// Languages for cover letters and translations (same list as backend/src/constants/languages.js)
export const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "es", label: "Español" },
];

// Skill categories (same list as backend/src/constants/profile.js)
export const SKILL_CATEGORIES = ["Languages", "Frameworks", "Databases", "Cloud & DevOps", "Tools", "Soft skills"];
