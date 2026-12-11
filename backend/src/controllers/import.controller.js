import { fetchPublicPage, ImportError } from "../services/safeFetch.js";
import { parseJobPage } from "../services/parseJobPage.js";
import { importWithAdapter } from "../services/atsAdapters.js";

// POST /api/import  { url }  → { draft, found }
// Nothing is saved: the user checks the draft in the form, then saves it.
export const importFromUrl = async (req, res, next) => {
  try {
    // 1) Known recruiting software (Greenhouse, Lever) → their official JSON API
    // 2) Any other page → read its schema.org JobPosting data (or its title tags)
    let result = await importWithAdapter(req.body.url);
    if (!result) {
      const { html, finalUrl } = await fetchPublicPage(req.body.url);
      result = parseJobPage(html, finalUrl);
    }

    if (!result.draft.position && !result.draft.company) {
      return res.status(422).json({
        message: "No job details found on this page (some sites load them with JavaScript). Add this one by hand.",
      });
    }
    res.json(result);
  } catch (err) {
    if (err instanceof ImportError) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};