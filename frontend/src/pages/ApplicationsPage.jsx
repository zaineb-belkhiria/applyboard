import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CalendarClock, Inbox, MapPin, Plus, SearchX, Sparkles } from "lucide-react";
import { useApplications, useCreateApplication } from "../hooks/useApplications";
import { useDebounce } from "../hooks/useDebounce";
import Modal from "../components/Modal";
import ApplicationForm from "../components/ApplicationForm";
import ApplicationFilters from "../components/ApplicationFilters";
import ImportLinkModal from "../components/ImportLinkModal";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import { typeLabel } from "../lib/constants";
import { formatDate } from "../lib/dates";
import { toFieldErrors } from "../lib/errors";
import { ui } from "../lib/ui";

const LIMIT = 10;

export default function ApplicationsPage() {
  const navigate = useNavigate();

  // 1) The filters live in the URL: /applications?q=sap&status=applied&page=2
  //    → a filtered list can be bookmarked, shared, and survives F5
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") ?? "";
  const type = searchParams.get("type") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Number(searchParams.get("page") ?? 1);
  const q = searchParams.get("q") ?? "";

  // 2) The search box updates instantly, but the URL (and the API call) only after a pause
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebounce(search);

  // Changes one filter in the URL, and goes back to page 1 (except when changing page)
  const setParam = (key, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value === "" || value == null || (key === "sort" && value === "newest")) next.delete(key);
      else next.set(key, String(value));
      if (key !== "page") next.delete("page");
      return next;
    });
  };

  useEffect(() => {
    if (debouncedSearch !== q) setParam("q", debouncedSearch.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const clearFilters = () => {
    setSearch("");
    setSearchParams({});
  };

  const hasFilters = Boolean(q || status || type || sort !== "newest");

  // 3) Ask the API for exactly this page with these filters
  const { data, isPending, isError, error, isFetching } = useApplications({
    q, status, type, sort, page, limit: LIMIT,
  });
  const applications = data?.applications ?? [];
  const total = data?.total ?? 0;

  // New application (empty, or pre-filled by an import)
  const [showNew, setShowNew] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [imported, setImported] = useState(null); // { draft, found } from /api/import or /api/ai/extract
  const create = useCreateApplication();
  const closeNew = () => {
    setShowNew(false);
    setImported(null);
    create.reset();
  };
  const handleCreate = (form) => create.mutate(form, { onSuccess: closeNew });

  // The import worked → open the normal form with the draft inside
  const handleImported = (result) => {
    setShowImport(false);
    setImported(result);
    setShowNew(true);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Applications</h1>
          <p className="mt-1 text-sm text-muted">
            {isPending ? "Loading…" : `${total} application${total === 1 ? "" : "s"}${hasFilters ? " match your filters" : " tracked"}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className={`${ui.btnGhost} border border-line bg-surface`}>
            <Sparkles className="size-4 text-brand" />
            Import job
          </button>
          <button onClick={() => setShowNew(true)} className={ui.btnPrimary}>
            <Plus className="size-4" strokeWidth={2.5} />
            New application
          </button>
        </div>
      </div>

      <ImportLinkModal open={showImport} onClose={() => setShowImport(false)} onImported={handleImported} />

      <ApplicationFilters
        search={search}
        onSearch={setSearch}
        status={status}
        type={type}
        sort={sort}
        onChange={setParam}
        onClear={clearFilters}
        hasFilters={hasFilters}
      />

      <Modal
        open={showNew}
        title={imported ? "Check the imported job" : "New application"}
        description={
          imported
            ? imported.found === "ai"
              ? "Filled by AI from your text. AI can make mistakes: check every field, then save."
              : `Filled from ${imported.provider ? `${imported.provider}'s official API` : imported.draft.source}${imported.found === "meta" ? " (only the basics were found)" : ""}. Check it, then save.`
            : "Add a role you want to apply for, or already did."
        }
        onClose={closeNew}
      >
        {create.isError && !create.error.errors?.length && <p className={`${ui.alert} mb-4`}>{create.error.message}</p>}
        {/* key: a new draft gives a NEW form (useState only reads `initial` the first time) */}
        <ApplicationForm
          key={imported ? imported.draft.url || imported.draft.position : "empty"}
          initial={imported?.draft}
          onSubmit={handleCreate}
          onCancel={closeNew}
          submitting={create.isPending}
          fieldErrors={toFieldErrors(create.error?.errors)}
          submitLabel="Add application"
        />
      </Modal>

      {isError && <p className={ui.alert}>{error.message}</p>}

      {/* Loading skeleton (first load only) */}
      {isPending && (
        <div className={`${ui.card} divide-y divide-line`}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <div className="size-10 animate-pulse rounded-xl bg-surface-2" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 animate-pulse rounded bg-surface-2" />
                <div className="h-3 w-1/4 animate-pulse rounded bg-surface-2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty: no application at all */}
      {!isPending && !isError && total === 0 && !hasFilters && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <Inbox className="size-6" />
          </div>
          <p className="mt-4 font-medium">No applications yet</p>
          <p className="mt-1 text-sm text-muted">Add the first role you're interested in.</p>
          <button onClick={() => setShowNew(true)} className={`${ui.btnPrimary} mt-6`}>
            <Plus className="size-4" strokeWidth={2.5} /> New application
          </button>
        </div>
      )}

      {/* Empty: the filters match nothing */}
      {!isPending && !isError && total === 0 && hasFilters && (
        <div className="rounded-2xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-surface-2 text-muted">
            <SearchX className="size-6" />
          </div>
          <p className="mt-4 font-medium">No application matches</p>
          <p className="mt-1 text-sm text-muted">Try another word or remove a filter.</p>
          <button onClick={clearFilters} className={`${ui.btnGhost} mt-4 border border-line`}>Clear filters</button>
        </div>
      )}

      {/* Table */}
      {total > 0 && (
        <div className={`${ui.card} overflow-hidden transition-opacity ${isFetching ? "opacity-60" : ""}`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-surface-2/50 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">Company</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {applications.map((a) => (
                <tr
                  key={a._id}
                  onClick={() => navigate(`/applications/${a._id}`)}
                  className="cursor-pointer transition hover:bg-surface-2/60"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-sm font-semibold text-fg ring-1 ring-line">
                        {a.company[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/applications/${a._id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate font-medium hover:text-brand"
                        >
                          {a.company}
                        </Link>
                        <p className="truncate text-xs text-muted">
                          {a.position}
                          {a.location && (
                            <span className="ml-2 inline-flex items-center gap-1">
                              <MapPin className="size-3" /> {a.location}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted">{typeLabel(a.type)}</td>
                  <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-4 text-muted">
                    {a.deadline ? (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="size-3.5" /> {formatDate(a.deadline)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            page={data.page}
            pages={data.pages}
            total={total}
            limit={data.limit}
            onChange={(p) => setParam("page", p)}
          />
        </div>
      )}
    </div>
  );
}