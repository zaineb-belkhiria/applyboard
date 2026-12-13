import { useState } from "react";
import { Globe, Link as LinkIcon, Loader2, MapPin, Pencil } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useUpdateProfile } from "../../hooks/useAi";
import { toFieldErrors } from "../../lib/errors";
import { ui } from "../../lib/ui";

const LINKS = [
  { key: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/in/…" },
  { key: "github", label: "GitHub", placeholder: "https://github.com/…" },
  { key: "portfolio", label: "Portfolio", placeholder: "https://…" },
];

const initials = (name = "") => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

// The identity card: shows the profile, or a small form to edit it
export default function ProfileCard({ profile }) {
  const { updateUser } = useAuth();
  const save = useUpdateProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);

  const start = () => {
    setForm({
      name: profile.name,
      headline: profile.headline,
      location: profile.location,
      links: { linkedin: "", github: "", portfolio: "", ...profile.links },
    });
    save.reset();
    setEditing(true);
  };

  const submit = (e) => {
    e.preventDefault();
    save.mutate(form, {
      onSuccess: (data) => {
        updateUser({ name: data.profile.name }); // the sidebar shows the new name too
        setEditing(false);
      },
    });
  };

  const errors = toFieldErrors(save.error?.errors);
  const field = (label, value, onChange, error, placeholder) => (
    <label className="block">
      <span className={ui.label}>{label}</span>
      <input className={error ? ui.inputError : ui.input} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      {error && <span className={ui.error}>{error}</span>}
    </label>
  );

  if (editing) {
    return (
      <form onSubmit={submit} className={`${ui.card} space-y-3.5 p-6`}>
        {field("Name", form.name, (v) => setForm({ ...form, name: v }), errors.name)}
        {field("Headline", form.headline, (v) => setForm({ ...form, headline: v }), errors.headline, "CS student · Full-stack developer")}
        {field("Location", form.location, (v) => setForm({ ...form, location: v }), errors.location, "City, Country · open to relocate")}
        {LINKS.map((l) =>
          field(l.label, form.links[l.key], (v) => setForm({ ...form, links: { ...form.links, [l.key]: v } }), errors[`links.${l.key}`], l.placeholder)
        )}
        {save.isError && !save.error.errors?.length && <p className={ui.alert}>{save.error.message}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={() => setEditing(false)} className={ui.btnGhost}>Cancel</button>
          <button disabled={save.isPending} className={ui.btnPrimary}>
            {save.isPending && <Loader2 className="size-4 animate-spin" />} Save
          </button>
        </div>
      </form>
    );
  }

  const links = LINKS.filter((l) => profile.links?.[l.key]);

  return (
    <section className={`${ui.card} relative overflow-hidden p-6`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-br from-emerald-400/25 via-teal-400/10 to-transparent" />
      <button onClick={start} className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1.5 text-xs font-medium text-muted ring-1 ring-line hover:text-fg">
        <Pencil className="size-3.5" /> Edit
      </button>

      <div className="relative grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-xl font-bold text-white shadow-lg shadow-emerald-600/25">
        {initials(profile.name)}
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight">{profile.name}</h2>
      <p className="mt-0.5 text-sm text-muted">{profile.headline || <button onClick={start} className="text-brand hover:underline">Add a headline</button>}</p>
      {profile.location && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" /> {profile.location}</p>
      )}

      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((l) => (
            <a key={l.key} href={profile.links[l.key]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium ring-1 ring-line hover:text-brand">
              {l.key === "portfolio" ? <Globe className="size-3.5" /> : <LinkIcon className="size-3.5" />} {l.label}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
