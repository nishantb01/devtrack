const router = require("express").Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = require("../middleware/auth");
const wrap = require("../middleware/asyncHandler");

const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post("/register", wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
  if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
  if (await User.findOne({ email: email.toLowerCase() })) return res.status(400).json({ message: "This email is already registered" });

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: makeToken(user._id), user: publicUser(user) });
}));

router.post("/login", wrap(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || "").toLowerCase() });
  if (!user || !(await user.matchPassword(password || ""))) {
    return res.status(401).json({ message: "Incorrect email or password" });
  }
  res.json({ token: makeToken(user._id), user: publicUser(user) });
}));

router.get("/me", protect, (req, res) => res.json({ user: publicUser(req.user) }));

module.exports = router;
