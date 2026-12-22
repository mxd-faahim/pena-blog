const router = require("express").Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Image = require("../models/Image");
const { verifyToken, signOut } = require("../lib/auth");
const { checkPassword, httpError } = require("../lib/validate");

const onlyMe = (req, res, next) => {
  if (req.params.id !== req.user.id) throw httpError(403, "You can only change your own account");
  next();
};

// Public profile: no email and no password.
router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id).select("username createdAt");
  if (!user) throw httpError(404, "User not found");
  res.json(user);
});

router.put("/:id", verifyToken, onlyMe, async (req, res) => {
  const { username, email, newPassword, currentPassword } = req.body || {};
  const user = await User.findById(req.user.id).select("+password");
  if (username !== undefined) user.username = username;
  if (email !== undefined) user.email = email;

  // A new email or password needs the current password.
  if (user.isModified("email") || newPassword) {
    const ok = await bcrypt.compare(String(currentPassword || ""), user.password);
    if (!ok) throw httpError(400, "Enter your current password to change your email or password");
  }
  if (newPassword) {
    checkPassword(newPassword);
    user.password = await bcrypt.hash(newPassword, 10);
  }
  await user.save();
  res.json({ _id: user.id, username: user.username, email: user.email });
});

// Deleting an account also deletes its posts, pictures and comments.
router.delete("/:id", verifyToken, onlyMe, async (req, res) => {
  const posts = await Post.find({ user: req.user.id }).distinct("_id");
  await Comment.deleteMany({ post: mongoose.trusted({ $in: posts }) });
  await Comment.deleteMany({ user: req.user.id });
  await Post.deleteMany({ user: req.user.id });
  await Image.deleteMany({ user: req.user.id });
  await User.findByIdAndDelete(req.user.id);
  signOut(res);
  res.json({ message: "Account deleted" });
});

module.exports = router;
