// Shared class names: change the look of every button or input from here
export const ui = {
  card: "rounded-2xl border border-line bg-surface shadow-card",
  label: "mb-1.5 block text-sm font-medium text-fg",
  input:
    "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition " +
    "placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15",
  inputError: "!border-rose-400 focus:!ring-rose-500/15",
  error: "mt-1.5 block text-xs font-medium text-rose-600 dark:text-rose-400",
  alert:
    "rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300",
  btnPrimary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg " +
    "shadow-sm shadow-brand/20 transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-4 " +
    "focus-visible:ring-brand/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60",
  btnGhost:
    "inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition " +
    "hover:bg-surface-2 hover:text-fg",
};
