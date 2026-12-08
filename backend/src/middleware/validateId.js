import mongoose from "mongoose";

// Refuses malformed ids before they reach the controller
export const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid id." });
  }
  next();
};