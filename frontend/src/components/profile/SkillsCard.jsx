import { useState } from "react";
import { Languages, Loader2, Plus, Sparkles, Wrench, X } from "lucide-react";
import { useExtractSkills, useUpdateProfile } from "../../hooks/useAi";
import { SKILL_CATEGORIES } from "../../lib/constants";
import { ui } from "../../lib/ui";

// Skills grouped by category. The AI fills them from the CV; the user can fix them.
export default function SkillsCard({ profile }) {
  const extract = useExtractSkills();
  const save = useUpdateProfile();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(SKILL_CATEGORIES[0]);
  const skills = profile.skills ?? [];

  const remove = (skill) => save.mutate({ skills: skills.filter((s) => s.name !== skill.name) });
  const add = (e) => {
    e.preventDefault();
    const value = name.trim();
    if (!value || skills.some((s) => s.name.toLowerCase() === value.toLowerCase())) return;
    save.mutate({ skills: [...skills, { name: value, category }] }, { onSuccess: () => setName("") });
  };
  const runAi = () => {
    if (skills.length && !window.confirm("Replace your current skills with the ones the AI finds in your CV?")) return;
    extract.mutate();
  };

  return (
    <section className={`${ui.card} space-y-5 p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-brand-soft text-brand"><Wrench className="size-4" /></div>
          <div>
            <h2 className="text-sm font-semibold">Skills</h2>
            <p className="text-xs text-muted">{skills.length ? `${skills.length} skills · click × to remove one` : "Let the AI read your CV, or add them yourself"}</p>
          </div>
        </div>
        <button onClick={runAi} disabled={extract.isPending} className={skills.length ? `${ui.btnGhost} border border-line` : ui.btnPrimary}>
          {extract.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          {extract.isPending ? "Reading your CV…" : skills.length ? "Extract again" : "Extract from my CV"}
        </button>
      </div>

      {extract.isError && <p className={ui.alert}>{extract.error.message}</p>}
      {save.isError && <p className={ui.alert}>{save.error.message}</p>}

      {SKILL_CATEGORIES.map((cat) => {
        const inCat = skills.filter((s) => s.category === cat);
        if (!inCat.length) return null;
        return (
          <div key={cat}>
            <p className="mb-2 text-xs font-medium text-muted">{cat}</p>
            <div className="flex flex-wrap gap-1.5">
              {inCat.map((s) => (
                <span key={s.name} className="inline-flex items-center gap-1 rounded-lg bg-brand-soft py-1 pl-2.5 pr-1 text-xs font-medium ring-1 ring-brand/20">
                  {s.name}
                  <button onClick={() => remove(s)} disabled={save.isPending} className="grid size-4 place-items-center rounded text-muted hover:bg-surface hover:text-fg" aria-label={`Remove ${s.name}`}>
                    <X className="size-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        );
      })}

      {profile.spokenLanguages?.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-medium text-muted">Spoken languages</p>
          <div className="flex flex-wrap gap-1.5">
            {profile.spokenLanguages.map((l) => (
              <span key={l.language} className="inline-flex items-center gap-1.5 rounded-lg bg-surface-2 px-2.5 py-1 text-xs ring-1 ring-line">
                <Languages className="size-3.5 text-muted" /> {l.language} <b>{l.level}</b>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Add one by hand */}
      <form onSubmit={add} className="flex flex-wrap gap-2 border-t border-line pt-4">
        <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Add a skill…" className="h-9 min-w-40 flex-1 rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/15" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="h-9 rounded-xl border border-line bg-surface px-2 text-sm" aria-label="Category">
          {SKILL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button disabled={!name.trim() || save.isPending} className={`${ui.btnGhost} border border-line`}><Plus className="size-4" /> Add</button>
      </form>
    </section>
  );
}
