import { Crosshair } from "lucide-react";
import { useUpdateProfile } from "../../hooks/useAi";
import { ui } from "../../lib/ui";
import ChipsInput from "./ChipsInput";

// What you're looking for, and where. Saved as soon as a chip is added or removed.
export default function TargetsCard({ profile }) {
  const save = useUpdateProfile();
  return (
    <section className={`${ui.card} space-y-5 p-6`}>
      <h2 className="inline-flex items-center gap-2 text-sm font-semibold"><Crosshair className="size-4 text-brand" /> What I'm looking for</h2>
      <div>
        <p className="mb-2 text-xs font-medium text-muted">Target roles · the CV review uses them</p>
        <ChipsInput values={profile.targetRoles ?? []} onChange={(v) => save.mutate({ targetRoles: v })} placeholder="e.g. Backend intern" disabled={save.isPending} />
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-muted">Countries / cities</p>
        <ChipsInput values={profile.targetLocations ?? []} onChange={(v) => save.mutate({ targetLocations: v })} placeholder="e.g. Remote, Germany" disabled={save.isPending} />
      </div>
      {save.isError && <p className={ui.alert}>{save.error.message}</p>}
    </section>
  );
}
