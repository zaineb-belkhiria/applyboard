import mongoose from "mongoose";
import Application from "../models/Application.js";
import { STATUSES } from "../constants/applications.js";

// The filter used by EVERY query: only my applications
const mine = (req, extra = {}) => ({ owner: req.user.id, ...extra });

// GET /api/applications
// "c++" would break a regex ("+" is special) → we escape special characters
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORT_STAGES = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1, createdAt: -1 },
  deadline: { noDeadline: 1, deadline: 1 }, // applications without a deadline go last
};

// GET /api/applications?q=&status=&type=&sort=&page=&limit=
export const getApplications = async (req, res, next) => {
  try {
    const { q, status, type, sort, page, limit } = req.validatedQuery;

    // aggregate() does NOT convert a string id into an ObjectId → we do it ourselves
    const match = { owner: new mongoose.Types.ObjectId(req.user.id) };
    if (status) match.status = status;
    if (type) match.type = type;
    if (q) {
      const regex = new RegExp(escapeRegex(q), "i"); // "i" = ignore upper/lower case
      match.$or = [{ company: regex }, { position: regex }, { location: regex }];
    }

    // Two requests at the same time: the total count and the current page
    const [total, applications] = await Promise.all([
      Application.countDocuments(match),
      Application.aggregate([
        { $match: match },
        { $addFields: { noDeadline: { $eq: [{ $ifNull: ["$deadline", null] }, null] } } },
        { $sort: SORT_STAGES[sort] },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { noDeadline: 0 } }, // remove the helper field
      ]),
    ]);

    res.json({ applications, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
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
// GET /api/applications/board → every application, grouped by column, in card order
export const getBoard = async (req, res, next) => {
  try {
    const applications = await Application.find(mine(req)).sort({ order: 1, createdAt: 1 });
    const board = Object.fromEntries(STATUSES.map((s) => [s, []])); // { wishlist: [], applied: [], … }
    for (const a of applications) board[a.status].push(a);
    res.json({ board });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/applications/:id/move  { status, index }
// Drops a card into column `status` at position `index`, then renumbers the columns
export const moveApplication = async (req, res, next) => {
  try {
    const { status, index } = req.body;
    const card = await Application.findOne(mine(req, { _id: req.params.id }));
    if (!card) return res.status(404).json({ message: "Application not found." });

    const from = card.status;

    // The target column WITHOUT the moved card, in its current order
    const column = await Application.find(mine(req, { status, _id: { $ne: card._id } }))
      .sort({ order: 1, createdAt: 1 })
      .select("_id");
    const ids = column.map((c) => c._id);
    ids.splice(Math.min(index, ids.length), 0, card._id); // insert the card at its new place

    // One update per card: order = its position (0, 1, 2…)
    const ops = ids.map((id, i) => ({
      updateOne: { filter: { _id: id, owner: card.owner }, update: { $set: { order: i } } },
    }));

    // The moved card also gets its new status (and appliedAt the first time it reaches "applied")
    const cardSet = { status, order: ids.indexOf(card._id) };
    if (status === "applied" && !card.appliedAt) cardSet.appliedAt = new Date();
    ops.push({ updateOne: { filter: { _id: card._id, owner: card.owner }, update: { $set: cardSet } } });

    // If it left another column, close the gap there too
    if (from !== status) {
      const old = await Application.find(mine(req, { status: from, _id: { $ne: card._id } }))
        .sort({ order: 1, createdAt: 1 })
        .select("_id");
      old.forEach((c, i) =>
        ops.push({ updateOne: { filter: { _id: c._id, owner: card.owner }, update: { $set: { order: i } } } })
      );
    }

    await Application.bulkWrite(ops); // all updates in ONE trip to the database

    const application = await Application.findById(card._id);
    res.json({ application });
  } catch (err) {
    next(err);
  }
};