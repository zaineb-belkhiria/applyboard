import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false → never returned by a query unless explicitly asked
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // The CV as plain text, pasted once on the Profile page (used by the AI assistant)
    cvText: { type: String, maxlength: 12000, default: "" },

    // Demo accounts ("Try the demo") are deleted automatically by MongoDB at this date
    isDemo: { type: Boolean, default: false },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// TTL index: MongoDB deletes the document when expiresAt is in the past (null = never)
userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.User || mongoose.model("User", userSchema);