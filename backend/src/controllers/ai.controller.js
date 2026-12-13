import Application from "../models/Application.js";
import User from "../models/User.js";
import { AiError, generateJson, generateText } from "../services/gemini.js";
import { ANALYZE, EXTRACT, LETTER, TRANSLATE } from "../services/aiPrompts.js";
import { TYPES } from "../constants/applications.js";

// The AI's answer is checked like any user input: right type, right length, no surprises
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v, max, itemMax = 200) => (Array.isArray(v) ? v.slice(0, max).map((x) => str(x, itemMax)).filter(Boolean) : []);
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(v).getTime());
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const handle = (err, res, next) =>
  err instanceof AiError ? res.status(err.status).json({ message: err.message }) : next(err);

// POST /api/ai/extract  { text }  → { draft, found: "ai" }   (nothing is saved)
export const extractFromText = async (req, res, next) => {
  try {
    const { text } = req.body;
    const ai = await generateJson({ system: EXTRACT.system, schema: EXTRACT.schema, prompt: EXTRACT.prompt(text) });

    const draft = {
      company: str(ai.company, 100),
      position: str(ai.position, 120),
      location: str(ai.location, 100),
      type: TYPES.includes(ai.type) ? ai.type : undefined,
      deadline: isDate(ai.deadline) ? ai.deadline : "",
      salary: str(ai.salary, 60),
      contact: { name: str(ai.contactName, 80), email: isEmail(ai.contactEmail) ? ai.contactEmail : "" },
      notes: text.slice(0, 5000), // keep the job ad: the match analysis reads it later
    };
    if (!draft.company && !draft.position) {
      return res.status(422).json({ message: "The AI found no job in this text." });
    }
    res.json({ draft, found: "ai" });
  } catch (err) {
    handle(err, res, next);
  }
};

// Loads the application (mine only) + my CV.
// If something is missing, it ANSWERS the request itself and returns null.
async function loadForAi(req, res) {
  const [app, user] = await Promise.all([
    Application.findOne({ _id: req.params.id, owner: req.user.id }),
    User.findById(req.user.id).select("name cvText"),
  ]);
  const fail = (status, message) => {
    res.status(status).json({ message });
    return null; // ⚠️ res.json() returns res (truthy!) → return null explicitly
  };
  if (!app) return fail(404, "Application not found.");
  if (!user?.cvText || user.cvText.trim().length < 100) {
    return fail(400, "Add your CV on the Profile page first, the AI needs it to compare.");
  }
  if (!app.notes || app.notes.trim().length < 80) {
    return fail(400, "Paste the job ad text in the Notes of this application first (Edit → Notes).");
  }
  return { app, user };
}

// POST /api/applications/:id/analyze → { application }  (analysis saved on the application)
export const analyzeApplication = async (req, res, next) => {
  try {
    const loaded = await loadForAi(req, res);
    if (!loaded) return;
    const { app, user } = loaded;

    const ai = await generateJson({ system: ANALYZE.system, schema: ANALYZE.schema, prompt: ANALYZE.prompt(app.notes, user.cvText) });

    app.analysis = {
      score: Math.max(0, Math.min(100, Math.round(Number(ai.score) || 0))),
      summary: str(ai.summary, 400),
      skills: (Array.isArray(ai.skills) ? ai.skills : [])
        .slice(0, 14)
        .map((s) => ({ name: str(s?.name, 60), required: Boolean(s?.required), have: Boolean(s?.have) }))
        .filter((s) => s.name),
      languages: (Array.isArray(ai.languages) ? ai.languages : [])
        .slice(0, 4)
        .map((l) => ({ language: str(l?.language, 30), level: str(l?.level, 30) }))
        .filter((l) => l.language),
      strengths: list(ai.strengths, 4, 250),
      gaps: list(ai.gaps, 4, 250),
      analyzedAt: new Date(),
    };
    await app.save();
    res.json({ application: app });
  } catch (err) {
    handle(err, res, next);
  }
};

// POST /api/applications/:id/cover-letter  { language: "de" | "en" } → { application }
export const writeCoverLetter = async (req, res, next) => {
  try {
    const loaded = await loadForAi(req, res);
    if (!loaded) return;
    const { app, user } = loaded;
    const { language } = req.body;

    const text = await generateText({
      system: LETTER.system(language),
      prompt: LETTER.prompt({
        job: app.notes,
        cv: user.cvText,
        name: user.name,
        company: app.company,
        position: app.position,
        contact: app.contact?.name,
      }),
    });

    app.coverLetter = { text: text.trim().slice(0, 6000), language, createdAt: new Date() };
    await app.save();
    res.json({ application: app });
  } catch (err) {
    handle(err, res, next);
  }
};

// POST /api/ai/translate  { text, to: "en" | "fr" | "de" } → { text }   (nothing is saved)
export const translateText = async (req, res, next) => {
  try {
    const { text, to } = req.body;
    const translated = await generateText({ system: TRANSLATE.system(to), prompt: TRANSLATE.prompt(text), temperature: 0.2 });
    res.json({ text: translated.trim().slice(0, 10000) });
  } catch (err) {
    handle(err, res, next);
  }
};

// GET /api/profile → { cvText, weeklyGoal }
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("cvText weeklyGoal");
    res.json({ cvText: user?.cvText ?? "", weeklyGoal: user?.weeklyGoal ?? 5 });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/profile  { cvText?, weeklyGoal? } → { cvText, weeklyGoal }  (only the fields sent change)
export const updateProfile = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user.id }, req.body, { runValidators: true });
    const user = await User.findById(req.user.id).select("cvText weeklyGoal");
    res.json({ cvText: user.cvText, weeklyGoal: user.weeklyGoal });
  } catch (err) {
    next(err);
  }
};
