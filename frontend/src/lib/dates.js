// "2026-12-20T00:00:00.000Z" → "20 Dec 2026"   (null → "—")
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";

// For <input type="date">: "2026-12-20T00:00:00.000Z" → "2026-12-20"
export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : "");

// Whole days from today to a date: 3 = in 3 days, 0 = today, -2 = 2 days ago
export const daysUntil = (iso) => {
  if (!iso) return null;
  const day = 24 * 60 * 60 * 1000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / day);
};

// "in 3 days", "today", "2 days ago"
export const relativeDays = (iso) => {
  const d = daysUntil(iso);
  if (d === null) return "";
  if (d === 0) return "today";
  if (d === 1) return "tomorrow";
  if (d === -1) return "yesterday";
  return d > 0 ? `in ${d} days` : `${-d} days ago`;
};