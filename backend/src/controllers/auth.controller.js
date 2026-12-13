import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import User from "../models/User.js";
import Application from "../models/Application.js";
import { DEMO_CV, DEMO_PROFILE, demoApplications, demoHistory } from "../services/demoData.js";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000; // in milliseconds

// Cookie settings: the same object is used to set AND to clear the cookie
const cookieOptions = {
  httpOnly: true,                                  // JavaScript in the page cannot read it
  secure: process.env.NODE_ENV === "production",   // HTTPS only, online
  sameSite: "lax",                                 // not sent by other websites' forms
  path: "/",
};

// Only the fields the frontend may see
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, isDemo: u.isDemo });

// Creates the token and puts it in the cookie
const sendAuth = (res, status, user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
  res.cookie("token", token, { ...cookieOptions, maxAge: SEVEN_DAYS });
  res.status(status).json({ user: publicUser(user) }); // the token is NOT in the body
};

// POST /api/auth/signup  (body already checked by validate(signupSchema))
export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (await User.exists({ email })) {
      return res.status(409).json({ message: "This e-mail is already used." });
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash });
    sendAuth(res, 201, user);
  } catch (err) {
    next(err); // → the error handler in app.js
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password"); // ask for the hidden field
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Wrong e-mail or password." });
    }

    sendAuth(res, 200, user);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/demo → a fresh private sandbox, full of realistic data, deleted after 24 h
export const demo = async (req, res, next) => {
  try {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const id = crypto.randomBytes(6).toString("hex");
    const user = await User.create({
      name: "Alex Morgan",
      email: `demo-${id}@demo.applyboard.app`,
      password: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10), // random: nobody can log in with it
      isDemo: true,
      expiresAt,
      cvText: DEMO_CV,
      ...DEMO_PROFILE,
    });

    // "order" = position in its column, like real cards
    const perColumn = {};
    const docs = demoApplications().map((a) => ({
      ...a,
      owner: user._id,
      order: (perColumn[a.status] = (perColumn[a.status] ?? -1) + 1),
      history: demoHistory(a),
      expiresAt,
    }));
    await Application.insertMany(docs);

    sendAuth(res, 201, user);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.status(200).json({ message: "Logged out." });
};

// GET /api/auth/me  (protect has already put { id, role } in req.user)
export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "Account not found." });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};