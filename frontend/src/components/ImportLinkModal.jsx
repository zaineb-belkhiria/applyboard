import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileText, Link2, Loader2, Sparkles } from "lucide-react";
import Modal from "./Modal";
import { importApi } from "../api/import";
import { aiApi } from "../api/ai";
import { ui } from "../lib/ui";

const EXAMPLES = ["company career pages", "Personio", "Greenhouse", "Lever"];

const TABS = [
  { id: "link", label: "From a link", icon: Link2 },
  { id: "text", label: "Paste text (AI)", icon: FileText },
];

// Two ways to import a job. On success, the parent opens the normal form, pre-filled.
export default function ImportLinkModal({ open, onClose, onImported }) {
  const [tab, setTab] = useState("link");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");

  // One mutation, two possible calls
  const importJob = useMutation({
    mutationFn: () => (tab === "link" ? importApi.fromUrl(url.trim()) : aiApi.extract(text)),
  });

  const reset = () => {
    setUrl("");
    setText("");
    importJob.reset();
  };
  const close = () => {
    reset();
    onClose();
  };
  const switchTab = (id) => {
    setTab(id);
    importJob.reset();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    importJob.mutate(undefined, {
      onSuccess: (result) => {
        reset();
        onImported(result); // { draft, found, provider? }
      },
    });
  };

  const ready = tab === "link" ? url.trim() : text.trim().length >= 80;

  return (
    <Modal
      open={open}
      onClose={close}
      title="Import a job"
      description="ApplyBoard fills the form for you. You check it before saving."
      size="max-w-xl"
    >
      {/* Tabs */}
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => switchTab(id)}
            className={
              "inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition " +
              (tab === id ? "bg-surface text-fg shadow-card" : "text-muted hover:text-fg")
            }
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "link" ? (
          <>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                className={`${ui.input} pl-10`}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://jobs.lever.co/…"
                autoFocus
                inputMode="url"
              />
            </div>
            <p className="text-xs text-muted">
              Paste the link of ONE job ad. Works best with {EXAMPLES.join(", ")}. Big job boards (LinkedIn, Indeed) block robots: use the "Paste text" tab for those.
            </p>
          </>
        ) : (
          <>
            <textarea
              className={`${ui.input} min-h-56 text-[13px] leading-relaxed`}
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 15000))}
              placeholder="Open the job ad (LinkedIn, Indeed, a PDF…), select the whole text (Ctrl+A), copy and paste it here."
              autoFocus
            />
            <p className="text-xs text-muted">
              The AI reads it and fills company, position, city, type, deadline, salary and contact. The text is kept in Notes for the match analysis.
            </p>
          </>
        )}

        {importJob.isError && <p className={ui.alert}>{importJob.error.message}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} className={ui.btnGhost}>Cancel</button>
          <button disabled={!ready || importJob.isPending} className={ui.btnPrimary}>
            {importJob.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {importJob.isPending ? (tab === "link" ? "Reading the page…" : "The AI is reading…") : "Import"}
          </button>
        </div>
      </form>
    </Modal>
  );
}