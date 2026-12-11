import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link2, Loader2, Sparkles } from "lucide-react";
import Modal from "./Modal";
import { importApi } from "../api/import";
import { ui } from "../lib/ui";

const EXAMPLES = ["company career pages", "Personio", "Greenhouse", "Lever"];
// Step 1 of the import: paste a link. On success, the parent opens the normal form, pre-filled.
export default function ImportLinkModal({ open, onClose, onImported }) {
  const [url, setUrl] = useState("");
  const importLink = useMutation({ mutationFn: importApi.fromUrl });

  const close = () => {
    setUrl("");
    importLink.reset();
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    importLink.mutate(url.trim(), {
      onSuccess: (result) => {
        setUrl("");
        importLink.reset();
        onImported(result); // { draft, found }
      },
    });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title="Import from a job link"
      description="Paste the link of a job ad. ApplyBoard reads the page and fills the form for you."
      size="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Link2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            className={`${ui.input} pl-10`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.stepstone.de/stellenangebote--…"
            autoFocus
            inputMode="url"
          />
        </div>

        {importLink.isError && <p className={ui.alert}>{importLink.error.message}</p>}

<p className="text-xs text-muted">
  Paste the link of ONE job ad. Works best with {EXAMPLES.join(", ")}. Big job boards (LinkedIn, Indeed) block robots: for those, paste the text in the AI assistant instead.
</p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={close} className={ui.btnGhost}>Cancel</button>
          <button disabled={!url.trim() || importLink.isPending} className={ui.btnPrimary}>
            {importLink.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {importLink.isPending ? "Reading the page…" : "Import"}
          </button>
        </div>
      </form>
    </Modal>
  );
}