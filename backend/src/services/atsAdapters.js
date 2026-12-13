import { fetchPublicPage } from "./safeFetch.js";
import { cut, decodeEntities, fit, guessType, htmlToText } from "./parseJobPage.js";

// ─────────────────────────────────────────────────────────────
// "Adapters" for recruiting software (ATS = Applicant Tracking System).
// Greenhouse and Lever build their job pages with JavaScript, so the HTML is
// almost empty… but they offer an OFFICIAL public API that returns clean JSON.
// Each adapter: does this URL belong to me? → call the API → same draft shape.
// Adding a new ATS later = adding one object to the list (Strategy pattern).
// ─────────────────────────────────────────────────────────────

const getJson = async (url) => JSON.parse((await fetchPublicPage(url, { json: true })).html);
const titleCase = (slug) => slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const greenhouse = {
  name: "Greenhouse",
  // boards.greenhouse.io/acme/jobs/123  ·  job-boards.greenhouse.io/acme/jobs/123  ·  job-boards.eu.greenhouse.io/…
  match(url) {
    if (!/(^|\.)greenhouse\.io$/.test(url.hostname)) return null;
    const m = url.pathname.match(/^\/([^/]+)\/jobs\/(\d+)/);
    return m && { board: m[1], id: m[2], eu: url.hostname.includes(".eu.") };
  },
  async fetch({ board, id, eu }, pageUrl) {
    const job = await getJson(`https://boards-api${eu ? ".eu" : ""}.greenhouse.io/v1/boards/${board}/jobs/${id}`);
    return {
      company: job.company_name || titleCase(board),
      position: job.title,
      location: job.location?.name,
      type: guessType(job.title) ?? "job", // no Praktikum/Werkstudent/Thesis word → a regular job
      url: job.absolute_url || pageUrl,
      deadline: job.application_deadline ? String(job.application_deadline).slice(0, 10) : "", // "2027-01-31T…" → "2027-01-31"
      notes: cut(htmlToText(decodeEntities(job.content || "")), 4000), // content is HTML, itself HTML-escaped
    };
  },
};

const lever = {
  name: "Lever",
  // jobs.lever.co/acme/1f2e…  ·  jobs.eu.lever.co/acme/1f2e…
  match(url) {
    if (!/^jobs(\.eu)?\.lever\.co$/.test(url.hostname)) return null;
    const m = url.pathname.match(/^\/([^/]+)\/([0-9a-f-]{36})/i);
    return m && { company: m[1], id: m[2], eu: url.hostname.includes(".eu.") };
  },
  async fetch({ company, id, eu }, pageUrl) {
    const job = await getJson(`https://api${eu ? ".eu" : ""}.lever.co/v0/postings/${company}/${id}`);
    const salary = job.salaryRange;
    return {
      company: titleCase(company),
      position: job.text,
      location: job.categories?.location,
      type: guessType(`${job.text} ${job.categories?.commitment || ""}`) ?? "job",
      url: job.hostedUrl || pageUrl,
      // interval: "per-hour-wage" → "hour", "per-month-salary" → "month"
      salary: salary?.min ? `${salary.min}–${salary.max} ${salary.currency} / ${String(salary.interval || "").replace(/^per-|-(wage|salary)$/g, "")}` : "",
      notes: cut([job.descriptionPlain, job.additionalPlain].filter(Boolean).join("\n\n").trim(), 4000),
    };
  },
};

const ADAPTERS = [greenhouse, lever];

// Returns { draft, found: "api", provider } if an adapter knows this URL, otherwise null
export async function importWithAdapter(rawUrl) {
  const url = new URL(rawUrl);
  for (const adapter of ADAPTERS) {
    const params = adapter.match(url);
    if (!params) continue;
    const draft = await adapter.fetch(params, rawUrl);
    return { draft: fit({ ...draft, source: url.hostname.replace(/^www\./, "") }), found: "api", provider: adapter.name };
  }
  return null;
}

export const _test = { greenhouse, lever }; // only for tests