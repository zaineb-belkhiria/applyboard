import mongoose from "mongoose";
import Application from "../models/Application.js";
import { STATUSES } from "../constants/applications.js";
import User from "../models/User.js";

// The filter used by EVERY query: only my applications
const mine = (req, extra = {}) => ({ owner: req.user.id, ...extra });

// Escapes characters that have a meaning in a regular expression: "C++" must search for "C++"
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// How each sort option orders the results
const SORT_STAGES = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  company: { company: 1, createdAt: -1 },
  deadline: { noDeadline: 1, deadline: 1 }, // soonest first, applications without a deadline at the end
};

// GET /api/applications?q=&status=&type=&sort=&page=&limit=
export const getApplications = async (req, res, next) => {
  try {
    const { q, status, type, sort, page, limit } = req.validatedQuery;

    // 1) Build the filter. aggregate() does NOT convert the id text to an ObjectId by itself: we do it.
    const match = { owner: new mongoose.Types.ObjectId(req.user.id) };
    if (status) match.status = status;
    if (type) match.type = type;
    if (q) {
      const regex = new RegExp(escapeRegex(q), "i"); // "i" = ignore upper/lower case
      match.$or = [{ company: regex }, { position: regex }, { location: regex }];
    }

    // 2) Count everything that matches (for "page 2 of 5") and fetch ONE page, in parallel
    const [total, applications] = await Promise.all([
      Application.countDocuments(match),
      Application.aggregate([
        { $match: match },
        { $addFields: { noDeadline: { $eq: [{ $ifNull: ["$deadline", null] }, null] } } },
        { $sort: SORT_STAGES[sort] },
        { $skip: (page - 1) * limit }, // jump over the previous pages
        { $limit: limit },             // keep one page
        { $project: { noDeadline: 0 } },
      ]),
    ]);

    res.json({
      applications,
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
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
    data.history = [{ from: null, to: status, at: new Date() }]; // first line of the timeline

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

    // The status changes? → remember it in the history (and the date of the first "applied")
    let push;
    if (changes.status) {
      const current = await Application.findOne(mine(req, { _id: req.params.id })).select("status appliedAt");
      if (current && current.status !== changes.status) {
        push = { history: { from: current.status, to: changes.status, at: new Date() } };
        // (the form sends appliedAt: null when the field is empty → treat it as "not given")
        if (changes.status === "applied" && !changes.appliedAt && !current.appliedAt) changes.appliedAt = new Date();
      }
    }

    const application = await Application.findOneAndUpdate(
      mine(req, { _id: req.params.id }),
      push ? { $set: changes, $push: push } : changes,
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
    // Only what a card shows (not the long notes / cover letter): a lighter, faster board
    const applications = await Application.find(mine(req))
      .sort({ order: 1, createdAt: 1 })
      .select("company position location type status order deadline followUpAt interviewAt appliedAt analysis.score checklist updatedAt")
      .lean();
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
    const cardUpdate = { $set: cardSet };
    if (from !== status) cardUpdate.$push = { history: { from, to: status, at: new Date() } }; // for the timeline
    ops.push({ updateOne: { filter: { _id: card._id, owner: card.owner }, update: cardUpdate } });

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

// "What should I do next?" → a short list, most urgent first
function nextActions(apps, today) {
  const DAY = 24 * 60 * 60 * 1000;
  const days = (date) => Math.round((new Date(date).setHours(0, 0, 0, 0) - today) / DAY);
  const actions = [];

  for (const a of apps) {
    const base = { id: a._id, company: a.company, position: a.position };
    if (a.status === "wishlist" && a.deadline) {
      const d = days(a.deadline);
      if (d < 0) actions.push({ ...base, kind: "missed", title: `Deadline passed for ${a.company}`, hint: "Apply anyway if it's still open, or remove it", due: d, rank: 4 });
      else if (d <= 7) actions.push({ ...base, kind: "deadline", title: `Apply to ${a.company}`, hint: a.position, due: d, rank: 0 });
    }
    if (["applied", "interview"].includes(a.status) && a.followUpAt && days(a.followUpAt) <= 3) {
      actions.push({ ...base, kind: "followup", title: `Follow up with ${a.company}`, hint: "A short, polite e-mail is enough", due: days(a.followUpAt), rank: 1 });
    }
    if (a.status === "interview") {
      const d = a.interviewAt ? days(a.interviewAt) : null;
      if (d === null || d >= 0) {
        // A date in the next 3 days is as urgent as a deadline
        actions.push({ ...base, kind: "interview", title: `Prepare your ${a.company} interview`, hint: "Re-read the job ad and your match analysis", due: d, rank: d !== null && d <= 3 ? 0 : 2 });
      }
    }
    if (a.status === "applied" && !a.followUpAt && a.appliedAt && days(a.appliedAt) <= -14) {
      actions.push({ ...base, kind: "stale", title: `No answer from ${a.company} for ${-days(a.appliedAt)} days`, hint: "Follow up, or move it to Rejected", due: null, rank: 3 });
    }
    if (a.status === "offer") {
      actions.push({ ...base, kind: "offer", title: `Answer the ${a.company} offer`, hint: "Compare it with your other processes first", due: null, rank: 1 });
    }
  }

  // Most urgent first: by kind, then by date (the closest first)
  return actions.sort((x, y) => x.rank - y.rank || (x.due ?? 99) - (y.due ?? 99)).slice(0, 8).map(({ rank, ...a }) => a);
}

// GET /api/applications/stats → numbers for the dashboard
export const getStats = async (req, res, next) => {
  try {
    const owner = new mongoose.Types.ObjectId(req.user.id); // aggregate() needs a real ObjectId
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const DAY = 24 * 60 * 60 * 1000;
    const WEEK = 7 * DAY;
    const in14Days = new Date(today.getTime() + 14 * DAY);
    const eightWeeksAgo = new Date(today.getTime() - 8 * WEEK);

    const [byStatusRaw, byTypeRaw, sentDates, deadlines, followUps, open, user] = await Promise.all([
      // 1) How many cards per column: [{ _id: "applied", count: 4 }, …]
      Application.aggregate([{ $match: { owner } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      // 2) How many per type
      Application.aggregate([{ $match: { owner } }, { $group: { _id: "$type", count: { $sum: 1 } } }]),
      // 3) The dates applications were sent, last 8 weeks (grouped by week below)
      Application.find({ owner, appliedAt: { $gte: eightWeeksAgo } }).select("appliedAt -_id").lean(),
      // 4) Deadlines in the next 14 days for roles not sent yet / just sent
      Application.find({ owner, status: { $in: ["wishlist", "applied"] }, deadline: { $gte: today, $lte: in14Days } })
        .sort({ deadline: 1 }).limit(5).select("company position deadline status").lean(),
      // 5) Follow-ups planned in the next 14 days (late ones too), still waiting for an answer
      Application.find({ owner, status: { $in: ["applied", "interview"] }, followUpAt: { $ne: null, $lte: in14Days } })
        .sort({ followUpAt: 1 }).limit(5).select("company position followUpAt status").lean(),
      // 6) Every application still in progress (for "Next actions")
      Application.find({ owner, status: { $ne: "rejected" } })
        .select("company position status deadline followUpAt interviewAt appliedAt").lean(),
      // 7) The user's weekly goal
      User.findById(req.user.id).select("weeklyGoal").lean(),
    ]);

    // [{ _id, count }] → { wishlist: 0, applied: 4, … } (every key present, even at 0)
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const row of byStatusRaw) byStatus[row._id] = row.count;
    const byType = Object.fromEntries(byTypeRaw.map((row) => [row._id, row.count]));

    // Funnel: everything that left "wishlist" was actually sent
    const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
    const sent = total - byStatus.wishlist;
    const answered = byStatus.interview + byStatus.offer + byStatus.rejected;
    const percent = (part) => (sent ? Math.round((part / sent) * 100) : 0);

    // Applications sent per week: 8 buckets (oldest → this week), weeks start on Monday
    const weekStart = (date) => {
      const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // go back to Monday
      return d;
    };
    const firstWeek = new Date(weekStart(today).getTime() - 7 * WEEK);
    const perWeek = Array.from({ length: 8 }, (_, i) => ({
      week: new Date(firstWeek.getTime() + i * WEEK).toISOString(), // the Monday of that week
      count: 0,
    }));
    for (const { appliedAt } of sentDates) {
      const i = Math.round((weekStart(appliedAt) - firstWeek) / WEEK);
      if (perWeek[i]) perWeek[i].count++;
    }

    // Weekly goal: this week's count + streak (weeks in a row that reached the goal)
    const weeklyGoal = user?.weeklyGoal ?? 5;
    const thisWeek = perWeek.at(-1).count;
    let streak = 0;
    // This week is still running: count it only if the goal is already reached
    for (let i = perWeek.length - (thisWeek >= weeklyGoal ? 1 : 2); i >= 0 && perWeek[i].count >= weeklyGoal; i--) streak++;

    const actions = nextActions(open, today);

    res.json({
      weeklyGoal,
      thisWeek,
      streak,
      actions,
      total,
      sent,
      byStatus,
      byType,
      responseRate: percent(answered), // % of sent applications that got any answer
      interviewRate: percent(byStatus.interview + byStatus.offer), // % that reached an interview
      perWeek,
      deadlines,
      followUps,
    });
  } catch (err) {
    next(err);
  }
};
