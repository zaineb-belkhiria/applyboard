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

    // Extra
    salary: { type: String, trim: true, maxlength: 60, default: "" },
    contact: {
      name: { type: String, trim: true, maxlength: 80, default: "" },
      email: { type: String, trim: true, lowercase: true, maxlength: 120, default: "" },
    },
    notes: { type: String, maxlength: 5000, default: "" },
  },
  { timestamps: true }
);

// Indexes: make the most frequent queries fast
applicationSchema.index({ owner: 1, status: 1, order: 1 }); // the board
applicationSchema.index({ owner: 1, createdAt: -1 });       // the list

export default mongoose.models.Application || mongoose.model("Application", applicationSchema);