import Application from "../models/Application.js";

// The filter used by EVERY query: only my applications
const mine = (req, extra = {}) => ({ owner: req.user.id, ...extra });

// GET /api/applications
export const getApplications = async (req, res, next) => {
  try {
    const applications = await Application.find(mine(req)).sort({ createdAt: -1 });
    res.json({ applications });
  } catch (err) {
    next(err);
  }
};

// GET /api/applications/:id
export const getApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne(mine(req, { _id: req.params.id }));
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ application });
  } catch (err) {
    next(err);
  }
};

// POST /api/applications
export const createApplication = async (req, res, next) => {
  try {
    const data = { ...req.body, owner: req.user.id }; // owner from the token, never from the body
    const status = data.status || "wishlist";

    // A card created as "applied" gets today's date if none was given
    if (status === "applied" && !data.appliedAt) data.appliedAt = new Date();

    // New card goes to the end of its column
    data.order = await Application.countDocuments(mine(req, { status }));

    const application = await Application.create(data);
    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/applications/:id  (only the fields sent are changed)
export const updateApplication = async (req, res, next) => {
  try {
    const changes = { ...req.body };
    delete changes.owner; // can never change owner

    // Moving to "applied" for the first time → remember the date
    if (changes.status === "applied" && changes.appliedAt === undefined) {
      const current = await Application.findOne(mine(req, { _id: req.params.id })).select("appliedAt");
      if (current && !current.appliedAt) changes.appliedAt = new Date();
    }

    const application = await Application.findOneAndUpdate(
      mine(req, { _id: req.params.id }),
      changes,
      { returnDocument: "after", runValidators: true }
    );
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ application });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/applications/:id
export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete(mine(req, { _id: req.params.id }));
    if (!application) return res.status(404).json({ message: "Application not found." });
    res.json({ message: "Application deleted." });
  } catch (err) {
    next(err);
  }
};