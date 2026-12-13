import { useState } from "react";
import { Plus, X } from "lucide-react";

// A list of short texts shown as chips. Type + Enter to add, × to remove.
export default function ChipsInput({ values, onChange, placeholder, max = 8, disabled = false }) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value || values.some((v) => v.toLowerCase() === value.toLowerCase()) || values.length >= max) return;
    onChange([...values, value]);
    setDraft("");
  };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-lg bg-surface-2 py-1 pl-2.5 pr-1 text-xs font-medium ring-1 ring-line">
            {v}
            <button onClick={() => onChange(values.filter((x) => x !== v))} disabled={disabled} className="grid size-4 place-items-center rounded text-muted hover:bg-surface hover:text-fg" aria-label={`Remove ${v}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-xs text-muted">Nothing yet.</span>}
      </div>
      {values.length < max && (
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="mt-2.5 flex gap-1.5">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 60))}
            placeholder={placeholder}
            disabled={disabled}
            className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2.5 text-xs outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
          <button disabled={!draft.trim() || disabled} className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-brand disabled:opacity-40" aria-label="Add">
            <Plus className="size-4" />
          </button>
        </form>
      )}
    </div>
  );
}
