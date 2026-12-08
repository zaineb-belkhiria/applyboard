// "2026-12-20T00:00:00.000Z" → "20 Dec 2026"   (null → "—")
export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "—";

// For <input type="date">: "2026-12-20T00:00:00.000Z" → "2026-12-20"
export const toInputDate = (iso) => (iso ? iso.slice(0, 10) : "");