import { statusInfo } from "../lib/constants";

export default function StatusBadge({ status }) {
  const s = statusInfo(status);
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      {s.label}
    </span>
  );
}