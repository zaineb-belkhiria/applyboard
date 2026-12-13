import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { useCreateApplication } from "../../hooks/useApplications";

// "+ Add" at the bottom of a column: company + position, created straight in this column
export default function QuickAdd({ status }) {
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const create = useCreateApplication();

  const close = () => {
    setOpen(false);
    setCompany("");
    setPosition("");
    create.reset();
  };

  const submit = (e) => {
    e.preventDefault();
    if (!company.trim() || !position.trim()) return;
    create.mutate({ company: company.trim(), position: position.trim(), status }, { onSuccess: close });
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted transition hover:bg-surface hover:text-fg"
      >
        <Plus className="size-3.5" /> Add
      </button>
    );
  }

  const field =
    "w-full rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";

  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === "Escape" && close()} className="space-y-1.5 rounded-xl border border-line bg-surface p-2 shadow-card">
      <input className={field} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" autoFocus />
      <input className={field} value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Position" />
      {create.isError && <p className="text-[11px] text-rose-600">{create.error.message}</p>}
      <div className="flex justify-end gap-1.5 pt-0.5">
        <button type="button" onClick={close} className="rounded-md px-2 py-1 text-xs text-muted hover:text-fg">Cancel</button>
        <button
          disabled={!company.trim() || !position.trim() || create.isPending}
          className="inline-flex items-center gap-1 rounded-md bg-brand px-2.5 py-1 text-xs font-semibold text-brand-fg disabled:opacity-50"
        >
          {create.isPending && <Loader2 className="size-3 animate-spin" />} Add
        </button>
      </div>
    </form>
  );
}
