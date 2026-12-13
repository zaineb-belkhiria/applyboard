import mongoose from "mongoose";
import { STATUSES, TYPES } from "../constants/applications.js";

const applicationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // What and where
    company: { type: String, required: true, trim: true, maxlength: 100 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 100, default: "" },
    type: { type: String, enum: TYPES, default: "internship" },
    url: { type: String, trim: true, default: "" },
    source: { type: String, trim: true, maxlength: 60, default: "" },

    // Where it stands
    status: { type: String, enum: STATUSES, default: "wishlist" },
    order: { type: Number, default: 0 }, // position inside its column on the board

    // Dates
    appliedAt: { type: Date, default: null },
    deadline: { type: Date, default: null },
    followUpAt: { type: Date, default: null },
    interviewAt: { type: Date, default: null }, // date of the next interview (calendar, alerts)

    // Extra
    salary: { type: String, trim: true, maxlength: 60, default: "" },
    contact: {
      name: { type: String, trim: true, maxlength: 80, default: "" },
      email: { type: String, trim: true, lowercase: true, maxlength: 120, default: "" },
    },
    notes: { type: String, maxlength: 5000, default: "" },

    // Filled by the AI assistant (never sent by the form: zod removes unknown fields)
    analysis: {
      type: {
        score: Number, // 0–100
        summary: String,
        skills: [{ _id: false, name: String, required: Boolean, have: Boolean }],
        languages: [{ _id: false, language: String, level: String }],
        strengths: [String],
        gaps: [String],
        analyzedAt: Date,
      },
      default: null,
    },
    coverLetter: {
      type: { text: String, language: String, createdAt: Date },
      default: null,
    },

    // Documents to prepare for this application: [{ label: "CV", done: true }]
    checklist: [
      {
        _id: false,
        label: { type: String, trim: true, maxlength: 80, required: true },
        done: { type: Boolean, default: false },
      },
    ],

    // Every status change, for the timeline: [{ from: "applied", to: "interview", at: Date }]
    history: [{ _id: false, from: String, to: String, at: Date }],

    // Only for demo data: deleted automatically with the demo account
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// Indexes: make the most frequent queries fast
applicationSchema.index({ owner: 1, status: 1, order: 1 }); // the board
applicationSchema.index({ owner: 1, createdAt: -1 });       // the list
applicationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // demo data disappears by itself

export default mongoose.models.Application || mongoose.model("Application", applicationSchema);