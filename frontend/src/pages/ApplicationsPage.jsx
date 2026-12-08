import { useApplications } from "../hooks/useApplications";
import StatusBadge from "../components/StatusBadge";
import { typeLabel } from "../lib/constants";
import { formatDate } from "../lib/dates";

export default function ApplicationsPage() {
  // TanStack Query gives the data AND the loading / error states
  const { data: applications = [], isPending, isError, error } = useApplications();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Applications</h1>
          <p className="text-sm text-slate-500">{applications.length} in total</p>
        </div>
      </div>

      {isPending && <p className="text-sm text-slate-400">Loading…</p>}
      {isError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error.message}</p>}

      {!isPending && !isError && applications.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <p className="font-medium text-slate-700">No applications yet</p>
          <p className="mt-1 text-sm text-slate-500">Your first one will appear here.</p>
        </div>
      )}

      {applications.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Position</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Deadline</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a._id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{a.company}</td>
                  <td className="px-4 py-3 text-slate-600">{a.position}</td>
                  <td className="px-4 py-3 text-slate-600">{typeLabel(a.type)}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(a.deadline)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}