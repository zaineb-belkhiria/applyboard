// A ring that fills up to the score (pure SVG: no chart library)
// `label` is optional: by default it describes a job match
export default function ScoreRing({ score, label: customLabel }) {
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const label = customLabel ?? (score >= 75 ? "Strong match" : score >= 50 ? "Good match" : score >= 30 ? "Partial match" : "Weak match");
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 80 80" className="size-20 -rotate-90" role="img" aria-label={`Match score ${score} out of 100`}>
        <circle cx="40" cy="40" r={r} className="fill-none stroke-surface-2" strokeWidth="8" />
        <circle
          cx="40" cy="40" r={r}
          className="fill-none stroke-brand transition-all duration-700"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div>
        <p className="text-3xl font-semibold tabular-nums">{score}<span className="text-base text-muted">/100</span></p>
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
    </div>
  );
}

