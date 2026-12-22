const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");
const User = require("../models/User");
const { signIn, signOut, currentUser } = require("../lib/auth");
const { checkPassword } = require("../lib/validate");

// Slows down anyone guessing passwords.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many tries. Wait 15 minutes and try again" },
});

router.post("/register", limiter, async (req, res) => {
  const { username, email, password } = req.body || {};
  checkPassword(password);
  const user = new User({ username, email, password: await bcrypt.hash(password, 10) });
  await user.save();
  await signIn(res, user);
  res.status(201).json(publicUser(user));
});

router.post("/login", limiter, async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || "").trim().toLowerCase() }).select("+password");
  const ok = user && (await bcrypt.compare(String(password || ""), user.password));
  if (!ok) return res.status(401).json({ message: "Wrong email or password" });
  await signIn(res, user);
  res.json(publicUser(user));
});

router.post("/logout", (req, res) => {
  signOut(res);
  res.json({ message: "Logged out" });
});

// Called when the page is refreshed, so the user stays logged in.
router.get("/refetch", async (req, res) => {
  const user = await currentUser(req);
  res.json(user ? publicUser(user) : null);
});

const publicUser = (user) => ({ _id: user.id, username: user.username, email: user.email });

module.exports = router;
