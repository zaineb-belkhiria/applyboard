import Modal from "./Modal";
import { ui } from "../lib/ui";

// "Are you sure?" window, used before anything that can't be undone
export default function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel, loading }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} size="max-w-md">
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button onClick={onCancel} className={ui.btnGhost}>Cancel</button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className={`${ui.btnPrimary} !bg-rose-600 !shadow-rose-600/20 hover:!bg-rose-700`}
        >
          {loading ? "Deleting…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}