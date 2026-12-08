import jwt from "jsonwebtoken";

// Reads the token from the cookie and checks it
export const protect = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: "Not logged in." });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, iat, exp }
    next();
  } catch {
    return res.status(401).json({ message: "Session expired, please log in again." });
  }
};

// Use AFTER protect
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admins only." });
  }
  next();
};