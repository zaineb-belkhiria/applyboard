import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Banknote, CalendarCheck, CalendarClock, ExternalLink, Mail, MapPin,
  Pencil, Radar, Trash2, User, BellRing, Briefcase, MessagesSquare,
} from "lucide-react";
import { useApplication, useDeleteApplication, useUpdateApplication } from "../hooks/useApplications";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import ApplicationForm from "../components/ApplicationForm";
import AiPanel from "../components/AiPanel";
import Timeline from "../components/Timeline";
import Checklist from "../components/Checklist";
import StatusBadge from "../components/StatusBadge";
import { STATUSES, typeLabel } from "../lib/constants";
import { daysUntil, formatDate, relativeDays } from "../lib/dates";
import { toFieldErrors } from "../lib/errors";
import { ui } from "../lib/ui";

// One line of information: icon + label + value
function Info({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted ring-1 ring-line">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <div className="mt-0.5 truncate text-sm font-medium">{children || <span className="text-muted">—</span>}</div>
      </div>
    </div>
  );
}

// A date with "in 3 days" next to it, red when it's in the past
function DateValue({ iso }) {
  if (!iso) return null;
  const late = daysUntil(iso) < 0;
  return (
    <span>
      {formatDate(iso)}{" "}
      <span className={`text-xs font-normal ${late ? "text-rose-600 dark:text-rose-400" : "text-muted"}`}>
        · {relativeDays(iso)}
      </span>
    </span>
  );
}

export default function ApplicationDetailPage() {
  const { id } = useParams(); // the :id in the URL
  const navigate = useNavigate();

  const { data: app, isPending, isError, error } = useApplication(id);
  const update = useUpdateApplication();
  const remove = useDeleteApplication();

  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isPending) {
    return <div className={`${ui.card} h-64 animate-pulse`} />;
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center">
        <p className="font-medium">{error.status === 404 ? "This application doesn't exist." : error.message}</p>
        <Link to="/applications" className={`${ui.btnGhost} mt-4`}>
          <ArrowLeft className="size-4" /> Back to applications
        </Link>
      </div>
    );
  }

  // Quick status change, without opening the form
  const changeStatus = (e) => update.mutate({ id, data: { status: e.target.value } });

  const handleEdit = (form) => {
    update.mutate({ id, data: form }, { onSuccess: () => setEditing(false) });
  };

  const handleDelete = () => {
    remove.mutate(id, { onSuccess: () => navigate("/applications", { replace: true }) });
  };

  return (
    <div className="space-y-6">
      <Link to="/applications" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Applications
      </Link>

      {/* Header card */}
      <div className={`${ui.card} p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-xl font-semibold text-white shadow-lg shadow-emerald-600/20">
              {app.company[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{app.position}</h1>
              <p className="mt-0.5 text-muted">
                {app.company}
                {app.location && <> · {app.location}</>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setEditing(true)} className={`${ui.btnGhost} border border-line`}>
              <Pencil className="size-4" /> Edit
            </button>
            <button
              onClick={() => setConfirmDelete(true)}
              className={`${ui.btnGhost} border border-line hover:!bg-rose-500/10 hover:!text-rose-600 dark:hover:!text-rose-400`}
            >
              <Trash2 className="size-4" /> Delete
            </button>
          </div>
        </div>

        {/* Status row */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <StatusBadge status={app.status} />
          <select
            value={app.status}
            onChange={changeStatus}
            disabled={update.isPending}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-fg outline-none focus:border-brand"
            aria-label="Change status"
          >
            {STATUSES.map((s) => <option key={s.value} value={s.value}>Move to: {s.label}</option>)}
          </select>
          {app.url && (
            <a href={app.url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
              View job posting <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Details + notes */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
        <div className={`${ui.card} grid gap-5 p-6 sm:grid-cols-2`}>
          <Info icon={Briefcase} label="Type">{typeLabel(app.type)}</Info>
          <Info icon={MapPin} label="Location">{app.location}</Info>
          <Info icon={CalendarCheck} label="Applied on">{app.appliedAt && formatDate(app.appliedAt)}</Info>
          <Info icon={CalendarClock} label="Deadline"><DateValue iso={app.deadline} /></Info>
          <Info icon={BellRing} label="Follow up on"><DateValue iso={app.followUpAt} /></Info>
          <Info icon={MessagesSquare} label="Interview"><DateValue iso={app.interviewAt} /></Info>
          <Info icon={Radar} label="Source">{app.source}</Info>
          <Info icon={Banknote} label="Salary">{app.salary}</Info>
          <Info icon={User} label="Contact">{app.contact?.name}</Info>
          <Info icon={Mail} label="Contact e-mail">
            {app.contact?.email && (
              <a href={`mailto:${app.contact.email}`} className="text-brand hover:underline">{app.contact.email}</a>
            )}
          </Info>
        </div>

        {/* What happened, and what's next */}
        <Timeline app={app} />
        </div>

        <div className="space-y-6">
        {/* Documents to send */}
        <Checklist app={app} />

        <div className={`${ui.card} p-6`}>
          <h2 className="text-sm font-semibold">Notes</h2>
          {app.notes ? (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">{app.notes}</p>
          ) : (
            <p className="mt-3 text-sm text-muted/70">No notes yet. Click Edit to add some.</p>
          )}
          <p className="mt-6 border-t border-line pt-4 text-xs text-muted/70">
            Added {formatDate(app.createdAt)} · Updated {formatDate(app.updatedAt)}
          </p>
        </div>
        </div>
      </div>
            {/* AI assistant: match analysis + cover letter */}
      <AiPanel app={app} />

      {/* Edit window: the SAME form as "New", filled with this application */}
      <Modal open={editing} title="Edit application" onClose={() => { setEditing(false); update.reset(); }}>
        {update.isError && !update.error.errors?.length && <p className={`${ui.alert} mb-4`}>{update.error.message}</p>}
        <ApplicationForm
          initial={app}
          onSubmit={handleEdit}
          onCancel={() => { setEditing(false); update.reset(); }}
          submitting={update.isPending}
          fieldErrors={toFieldErrors(update.error?.errors)}
          submitLabel="Save changes"
        />
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this application?"
        message={`${app.position} at ${app.company} will be deleted for good. This can't be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={remove.isPending}
      />
    </div>
  );
}