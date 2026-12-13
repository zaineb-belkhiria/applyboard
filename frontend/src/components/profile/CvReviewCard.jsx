import { Check, ClipboardCheck, Loader2, RefreshCw, Sparkles, Wrench } from "lucide-react";
import { useReviewCv } from "../../hooks/useAi";
import { formatDate } from "../../lib/dates";
import { ui } from "../../lib/ui";
import ScoreRing from "../ScoreRing";

const cvLabel = (score) => (score >= 80 ? "Strong CV" : score >= 60 ? "Good CV" : score >= 40 ? "Needs work" : "Weak CV");

// An honest AI review of the CV, with concrete fixes
export default function CvReviewCard({ profile }) {
  const review = useReviewCv();
  const r = profile.cvReview;

  return (
    <section className={`${ui.card} space-y-5 p-6`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-600/20">
            <ClipboardCheck className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">CV review</h2>
            <p className="text-xs text-muted">{r ? `Reviewed ${formatDate(r.reviewedAt)} · for your target roles` : "An honest score and concrete fixes"}</p>
          </div>
        </div>
        <button onClick={() => review.mutate()} disabled={review.isPending} className={r ? `${ui.btnGhost} border border-line` : ui.btnPrimary}>
          {review.isPending ? <Loader2 className="size-4 animate-spin" /> : r ? <RefreshCw className="size-4" /> : <Sparkles className="size-4" />}
          {review.isPending ? "Reviewing…" : r ? "Review again" : "Review my CV"}
        </button>
      </div>

      {review.isError && <p className={ui.alert}>{review.error.message}</p>}

      {r ? (
        <>
          <div className="flex flex-wrap items-center gap-6">
            <ScoreRing score={r.score} label={cvLabel(r.score)} />
            <p className="min-w-60 flex-1 text-sm">{r.summary}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-[1fr_1.6fr]">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">What works</p>
              <ul className="space-y-1.5 text-sm">
                {r.strengths.map((s) => <li key={s} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand" />{s}</li>)}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted">What to fix, most important first</p>
              <ol className="space-y-2.5">
                {r.fixes.map((f, i) => (
                  <li key={f.issue} className="rounded-xl bg-surface-2/60 p-3 text-sm ring-1 ring-line">
                    <p className="flex items-center gap-2 font-medium">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-surface text-[11px] font-semibold ring-1 ring-line">{i + 1}</span>
                      {f.issue}
                    </p>
                    <p className="mt-1 pl-7 text-muted">{f.fix}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </>
      ) : (
        !review.isPending && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Wrench className="size-4" /> Add your CV below, set your target roles, then ask for a review.
          </p>
        )
      )}
    </section>
  );
}
