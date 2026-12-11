// ─────────────────────────────────────────────────────────────
// Turns the HTML of a job page into a draft application.
// Most job sites (StepStone, Indeed, Personio, Greenhouse, company career
// pages…) hide a JSON block for Google Jobs, following schema.org/JobPosting:
//   <script type="application/ld+json">{ "@type": "JobPosting", "title": … }</script>
// We read THAT instead of guessing from the visible text.
// ─────────────────────────────────────────────────────────────

export const decodeEntities = (s = "") =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

// "<p>Hello<br>world</p>" → "Hello\nworld"
export const htmlToText = (html = "") =>
  decodeEntities(
    String(html)
      .replace(/<(br|\/p|\/li|\/h\d)\s*\/?>/gi, "\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const cut = (s, max) => (s && s.length > max ? s.slice(0, max - 1).trimEnd() + "…" : s);

// All JSON-LD objects of the page, flattened (some sites use arrays or "@graph")
function readJsonLd(html) {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const items = [];
  for (const [, raw] of blocks) {
    try {
      const data = JSON.parse(raw.trim());
      const stack = Array.isArray(data) ? [...data] : [data];
      while (stack.length) {
        const item = stack.shift();
        if (!item || typeof item !== "object") continue;
        items.push(item);
        if (Array.isArray(item["@graph"])) stack.push(...item["@graph"]);
      }
    } catch {
      // a broken block on the page → ignore it
    }
  }
  return items;
}

const isJobPosting = (item) => [].concat(item["@type"] || []).includes("JobPosting");

// <meta property="og:title" content="…">
function readMeta(html, name) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${name}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  return tag ? decodeEntities(tag.match(/content=["']([^"']*)["']/i)?.[1] || "").trim() : "";
}

// Praktikum / Werkstudent / Abschlussarbeit are German words worth catching
export function guessType(title = "", employmentType = []) {
  const t = title.toLowerCase();
  const types = [].concat(employmentType).map((e) => String(e).toUpperCase());
  if (/werkstudent|working student/.test(t)) return "working-student";
  if (/abschlussarbeit|masterarbeit|bachelorarbeit|thesis/.test(t)) return "thesis";
  if (/praktik|intern/.test(t) || types.includes("INTERN")) return "internship";
  if (types.includes("PART_TIME")) return "working-student";
  if (types.some((e) => ["FULL_TIME", "CONTRACTOR", "TEMPORARY"].includes(e))) return "job";
  return undefined; // unknown → the form keeps its default
}

// { currency: "EUR", value: { minValue: 1800, maxValue: 2000, unitText: "MONTH" } } → "1800–2000 EUR / month"
function formatSalary(base) {
  if (!base || typeof base !== "object") return "";
  const v = base.value ?? {};
  const amount =
    typeof v === "number" ? v
    : v.minValue && v.maxValue ? `${v.minValue}–${v.maxValue}`
    : v.value ?? v.minValue ?? v.maxValue;
  if (!amount) return "";
  const unit = (v.unitText || base.unitText || "").toLowerCase();
  return `${amount} ${base.currency || "EUR"}${unit ? ` / ${unit}` : ""}`;
}

// jobLocation can be one place or a list; we take the first city
function formatLocation(jobLocation, remote) {
  const place = [].concat(jobLocation || [])[0];
  const address = place?.address ?? {};
  const city = address.addressLocality || "";
  const country = typeof address.addressCountry === "object" ? address.addressCountry.name : address.addressCountry;
  const text = [city, country === "DE" ? "Germany" : country].filter(Boolean).join(", ");
  return remote ? (text ? `${text} (remote possible)` : "Remote") : text;
}

const toDate = (value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : "";
};

// MAIN FUNCTION → { draft, found: "jobposting" | "meta" | "none" }
export function parseJobPage(html, pageUrl) {
  const host = new URL(pageUrl).hostname.replace(/^www\./, "");
  const job = readJsonLd(html).find(isJobPosting);

  if (job) {
    const title = decodeEntities(job.title || job.name || "").trim();
    const org = [].concat(job.hiringOrganization || [])[0];
    const draft = {
      company: decodeEntities(typeof org === "string" ? org : org?.name || "").trim(),
      position: title,
      location: formatLocation(job.jobLocation, job.jobLocationType === "TELECOMMUTE"),
      type: guessType(title, job.employmentType),
      url: typeof job.url === "string" ? job.url : pageUrl,
      source: host,
      deadline: toDate(job.validThrough),
      salary: formatSalary(job.baseSalary),
      notes: cut(htmlToText(job.description), 4000),
    };
    return { draft: fit(draft), found: "jobposting" };
  }

  // No structured data: take what we can from the page's title tags…
  const siteName = readMeta(html, "og:site_name");
  const pageTitle = decodeEntities(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || "").trim();

  // "Job Application for Frontend Intern at ACME" (classic Greenhouse/Workable style)
  const applyFor = pageTitle.match(/^job application for\s+(.+?)\s+at\s+(.+)$/i);

  // og:title is sometimes just the company name ("commercetools") → then it is NOT the position
  const ogTitle = readMeta(html, "og:title");
  const rawTitle = applyFor?.[1] || (ogTitle && ogTitle.toLowerCase() !== siteName.toLowerCase() ? ogTitle : pageTitle);
  const title = cleanTitle(rawTitle, siteName);
  const onJobBoard = JOB_BOARDS.some((board) => host.includes(board));

  // …but never return junk: a generic title like "Job details" is NOT a position
  if (!title) return { draft: {}, found: "none" };

  const draft = {
    company: applyFor?.[2] || (onJobBoard ? "" : siteName), // on Talent.com, "Talent.com" is the website, not the employer
    position: title,
    type: guessType(title),
    url: pageUrl,
    source: host,
    notes: cut(htmlToText(readMeta(html, "og:description") || readMeta(html, "description")), 4000), // may contain HTML
  };
  return { draft: fit(draft), found: "meta" };
}

// Websites that list OTHER companies' jobs: their name is never the employer
const JOB_BOARDS = ["talent.com", "indeed.", "stepstone.", "linkedin.", "glassdoor.", "monster.", "xing.", "jobware.", "kununu.", "joblift.", "jooble.", "stellenanzeigen.", "arbeitsagentur."];

// Page titles that say nothing about the job
const GENERIC = /^(job details?|jobs?|careers?|karriere|stellenangebote?|stellenanzeige|job offer|apply now|home|search)$/i;

// "Frontend Intern (m/w/d) | ACME Careers" → "Frontend Intern (m/w/d)"
function cleanTitle(title, siteName) {
  let t = title;
  if (siteName) t = t.replace(new RegExp(`\\s*[|\\-–—:]\\s*${siteName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i"), "");
  t = t.replace(/\s*[|–—]\s*[^|–—]*\.(com|de|io|net|org)\s*$/i, "").trim(); // "… | Talent.com"
  if (siteName && t.toLowerCase() === siteName.toLowerCase()) return ""; // just the company/site name
  return GENERIC.test(t) ? "" : cut(t, 120);
}

// Same max lengths as the zod schema, so saving never fails because of the import
const LIMITS = { company: 100, position: 120, location: 100, source: 60, salary: 60, notes: 4000 };

// Cut long values and remove empty ones (the form keeps its own defaults for them)
export const fit = (obj) =>
  Object.fromEntries(
    Object.entries(obj)
      .filter(([, v]) => v !== "" && v != null)
      .map(([k, v]) => [k, LIMITS[k] ? cut(v, LIMITS[k]) : v])
  );