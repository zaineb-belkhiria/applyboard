import { fetchPublicPage, ImportError } from "../services/safeFetch.js";
import { parseJobPage } from "../services/parseJobPage.js";

// POST /api/import  { url }  → { draft, found }
// Nothing is saved: the user checks the draft in the form, then saves it.
export const importFromUrl = async (req, res, next) => {
  try {
    const { html, finalUrl } = await fetchPublicPage(req.body.url);
    const result = parseJobPage(html, finalUrl);

    if (!result.draft.position && !result.draft.company) {
      return res.status(422).json({ message: "No job details found on this page (some sites load them with JavaScript). Add this one by hand." });
    }
    res.json(result);
  } catch (err) {
    if (err instanceof ImportError) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};