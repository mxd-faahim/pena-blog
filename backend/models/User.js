const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Enter a username"],
      unique: true,
      trim: true,
      minlength: [3, "The username needs at least 3 characters"],
      maxlength: [30, "The username can have at most 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Enter an email address"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    // select: false means the password hash is never sent out by accident
    password: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
