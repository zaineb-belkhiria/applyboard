import mongoose from "mongoose";
import { SKILL_CATEGORIES } from "../constants/profile.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false → never returned by a query unless explicitly asked
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // The CV as plain text, pasted once on the Profile page (used by the AI assistant)
    cvText: { type: String, maxlength: 12000, default: "" },
    // Profile page
    headline: { type: String, maxlength: 120, default: "" }, // "Computer Science student · Full-stack developer"
    location: { type: String, maxlength: 80, default: "" },
    links: {
      linkedin: { type: String, maxlength: 200, default: "" },
      github: { type: String, maxlength: 200, default: "" },
      portfolio: { type: String, maxlength: 200, default: "" },
    },
    targetRoles: { type: [String], default: [] }, // ["Full-stack intern", "Junior backend developer"]
    targetLocations: { type: [String], default: [] }, // ["Germany", "Remote"]
    skills: [{ _id: false, name: String, category: { type: String, enum: SKILL_CATEGORIES } }],
    spokenLanguages: [{ _id: false, language: String, level: String }],
    cvReview: {
      type: {
        score: Number,
        summary: String,
        strengths: [String],
        fixes: [{ _id: false, issue: String, fix: String }],
        reviewedAt: Date,
      },
      default: null,
    },

    // How many applications the user wants to send per week (Dashboard)
    weeklyGoal: { type: Number, min: 1, max: 50, default: 5 },

    // Demo accounts ("Try the demo") are deleted automatically by MongoDB at this date
    isDemo: { type: Boolean, default: false },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index: MongoDB deletes the document when expiresAt is in the past (null = never)
userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.User || mongoose.model("User", userSchema);