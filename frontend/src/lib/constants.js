// Same values as the backend (backend/src/constants/applications.js), plus labels and colours
export const STATUSES = [
  { value: "wishlist", label: "Wishlist", badge: "bg-slate-100 text-slate-700" },
  { value: "applied", label: "Applied", badge: "bg-blue-100 text-blue-700" },
  { value: "interview", label: "Interview", badge: "bg-amber-100 text-amber-800" },
  { value: "offer", label: "Offer", badge: "bg-emerald-100 text-emerald-700" },
  { value: "rejected", label: "Rejected", badge: "bg-rose-100 text-rose-700" },
];

export const TYPES = [
  { value: "internship", label: "Internship" },
  { value: "working-student", label: "Working student" },
  { value: "job", label: "Job" },
  { value: "thesis", label: "Thesis" },
];

// Small helpers to find a label or a colour from a value
export const statusInfo = (value) => STATUSES.find((s) => s.value === value) ?? STATUSES[0];
export const typeLabel = (value) => TYPES.find((t) => t.value === value)?.label ?? value;