import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, FileCheck2, Loader2, Plus, Sparkles, X } from "lucide-react";
import { useSaveChecklist } from "../hooks/useApplications";
import { aiApi } from "../api/ai";
import { ui } from "../lib/ui";

// One click to add the usual documents (only the ones not already in the list are shown)
const COMMON = ["CV", "Cover letter", "Portfolio", "References", "Transcript of records", "Certificates", "Work samples"];

export default function Checklist({ app }) {
  const qc = useQueryClient();
  const save = useSaveChecklist(app._id);
  const [text, setText] = useState("");
  const items = app.checklist ?? [];

  // The AI reads the job ad (Notes) and adds the documents it asks for
  const suggest = useMutation({
    mutationFn: () => aiApi.suggestDocs(app._id),
    onSuccess: ({ application }) => {
      qc.setQueryData(["applications", app._id], application);
      qc.invalidateQueries({ queryKey: ["applications", "board"] });
    },
  });

  const has = (label) => items.some((i) => i.label.toLowerCase() === label.toLowerCase());
  const add = (label) => {
    const clean = label.trim().slice(0, 80);
    if (!clean || has(clean) || items.length >= 20) return;
    save.mutate([...items, { label: clean, done: false }]);
  };
  const toggle = (index) => save.mutate(items.map((it, i) => (i === index ? { ...it, done: !it.done } : it)));
  const remove = (index) => save.mutate(items.filter((_, i) => i !== index));

  const done = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((done / items.length) * 100) : 0;
  const missing = COMMON.filter((c) => !has(c));
  const letterReady = Boolean(app.coverLetter?.text);

  return (
    <section className={`${ui.card} p-6`}>
      <div className="flex items-center gap-2">
        <FileCheck2 className="size-4 text-brand" />
        <h2 className="text-sm font-semibold">Documents</h2>
        {items.length > 0 && (
          <span className={`ml-auto text-xs font-medium ${done === items.length ? "text-brand" : "text-muted"}`}>
            {done === items.length ? "All ready" : `${done} of ${items.length} ready`}
          </span>
        )}
      </div>

      {items.length > 0 && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Documents ready">
          <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
      )}

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">What do you need to send? Add the documents, then tick them when they're ready.</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {items.map((it, i) => (
            <li key={`${it.label}-${i}`} className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1 hover:bg-surface-2/60">
              <button
                onClick={() => toggle(i)}
                className={`grid size-5 shrink-0 place-items-center rounded-md ring-1 transition ${it.done ? "bg-brand text-brand-fg ring-brand" : "bg-surface ring-line hover:ring-brand"}`}
                role="checkbox"
                aria-checked={it.done}
                aria-label={it.label}
              >
                {it.done && <Check className="size-3.5" strokeWidth={3} />}
              </button>
              <span className={`min-w-0 flex-1 truncate text-sm ${it.done ? "text-muted line-through" : ""}`}>{it.label}</span>
              {/cover letter/i.test(it.label) && letterReady && !it.done && (
                <span className="shrink-0 rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-medium text-brand">AI draft ready</span>
              )}
              <button onClick={() => remove(i)} className="shrink-0 rounded p-0.5 text-muted opacity-0 transition hover:text-rose-600 focus:opacity-100 group-hover:opacity-100" aria-label={`Remove ${it.label}`}>
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Add your own */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add(text);
          setText("");
        }}
        className="mt-4 flex gap-2"
      >
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder="Add a document…" className={`${ui.input} py-2`} disabled={items.length >= 20} />
        <button type="submit" disabled={!text.trim()} className={`${ui.btnGhost} shrink-0 border border-line px-3 py-2 disabled:opacity-50`} aria-label="Add">
          <Plus className="size-4" />
        </button>
      </form>

      {/* Quick picks */}
      {missing.length > 0 && items.length < 20 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {missing.map((label) => (
            <button key={label} onClick={() => add(label)} className="rounded-lg px-2 py-1 text-xs text-muted ring-1 ring-line transition hover:bg-surface-2 hover:text-fg">
              + {label}
            </button>
          ))}
        </div>
      )}

      {/* AI */}
      <button onClick={() => suggest.mutate()} disabled={suggest.isPending} className={`${ui.btnGhost} mt-4 w-full border border-dashed border-brand/40 text-brand hover:bg-brand-soft hover:text-brand`}>
        {suggest.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
        {suggest.isPending ? "Reading the job ad…" : "Find the documents in the job ad"}
      </button>
      {suggest.isSuccess && (
        <p className="mt-2 text-center text-xs text-muted">
          {suggest.data.added ? `${suggest.data.added} document${suggest.data.added > 1 ? "s" : ""} added.` : "Nothing new: your list already has everything the ad asks for."}
        </p>
      )}
      {(suggest.isError || save.isError) && <p className={`${ui.alert} mt-3`}>{(suggest.error || save.error).message}</p>}
    </section>
  );
}
