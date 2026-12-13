import { useState } from "react";
import { STATUSES, TYPES } from "../lib/constants";
import { toInputDate } from "../lib/dates";
import { ui } from "../lib/ui";

const field = ui.input;

// Empty form, or the values of an existing application (for editing)
const toForm = (a = {}) => ({
  company: a.company ?? "",
  position: a.position ?? "",
  location: a.location ?? "",
  type: a.type ?? "internship",
  status: a.status ?? "wishlist",
  url: a.url ?? "",
  source: a.source ?? "",
  deadline: toInputDate(a.deadline),
  followUpAt: toInputDate(a.followUpAt),
  appliedAt: toInputDate(a.appliedAt),
  interviewAt: toInputDate(a.interviewAt),
  salary: a.salary ?? "",
  contact: { name: a.contact?.name ?? "", email: a.contact?.email ?? "" },
  notes: a.notes ?? "",
});

// One label + one control + its error
function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className={ui.label}>{label}</span>
      {children}
      {error && <span className={ui.error}>{error}</span>}
    </label>
  );
}

// Used for BOTH "new" and "edit": the parent decides what onSubmit does
export default function ApplicationForm({ initial, onSubmit, onCancel, submitting, fieldErrors = {}, submitLabel = "Save" }) {
  const [form, setForm] = useState(() => toForm(initial));

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const setContact = (name) => (e) => setForm({ ...form, contact: { ...form.contact, [name]: e.target.value } });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Company *" error={fieldErrors.company}>
        <input className={field} value={form.company} onChange={set("company")} placeholder="Siemens" autoFocus />
      </Field>
      <Field label="Position *" error={fieldErrors.position}>
        <input className={field} value={form.position} onChange={set("position")} placeholder="Software Engineering Intern" />
      </Field>

      <Field label="Location" error={fieldErrors.location}>
        <input className={field} value={form.location} onChange={set("location")} placeholder="City, Country, or Remote" />
      </Field>
      <Field label="Type" error={fieldErrors.type}>
        <select className={field} value={form.type} onChange={set("type")}>
          {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </Field>

      <Field label="Status" error={fieldErrors.status}>
        <select className={field} value={form.status} onChange={set("status")}>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </Field>
      <Field label="Job posting link" error={fieldErrors.url}>
        <input className={field} value={form.url} onChange={set("url")} placeholder="https://…" />
      </Field>

      <Field label="Deadline" error={fieldErrors.deadline}>
        <input type="date" className={field} value={form.deadline} onChange={set("deadline")} />
      </Field>
      <Field label="Follow up on" error={fieldErrors.followUpAt}>
        <input type="date" className={field} value={form.followUpAt} onChange={set("followUpAt")} />
      </Field>
      <Field label="Applied on" error={fieldErrors.appliedAt}>
        <input type="date" className={field} value={form.appliedAt} onChange={set("appliedAt")} />
      </Field>
      <Field label="Interview on" error={fieldErrors.interviewAt}>
        <input type="date" className={field} value={form.interviewAt} onChange={set("interviewAt")} />
      </Field>

      <Field label="Source" error={fieldErrors.source}>
        <input className={field} value={form.source} onChange={set("source")} placeholder="LinkedIn, company site…" />
      </Field>
      <Field label="Salary" error={fieldErrors.salary}>
        <input className={field} value={form.salary} onChange={set("salary")} placeholder="1 200 €/month" />
      </Field>

      <Field label="Contact name" error={fieldErrors["contact.name"]}>
        <input className={field} value={form.contact.name} onChange={setContact("name")} />
      </Field>
      <Field label="Contact e-mail" error={fieldErrors["contact.email"]}>
        <input className={field} value={form.contact.email} onChange={setContact("email")} />
      </Field>

      <Field label="Notes" error={fieldErrors.notes} className="sm:col-span-2">
        <textarea className={field} rows={4} value={form.notes} onChange={set("notes")} />
      </Field>

      <div className="mt-2 flex justify-end gap-3 border-t border-line pt-5 sm:col-span-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className={ui.btnGhost}>
            Cancel
          </button>
        )}
        <button disabled={submitting} className={ui.btnPrimary}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
