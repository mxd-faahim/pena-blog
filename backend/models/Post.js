const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Enter a title"],
      trim: true,
      maxlength: [140, "The title can have at most 140 characters"],
    },
    description: {
      type: String,
      required: [true, "Write something in the post"],
      trim: true,
      maxlength: [30000, "The post can have at most 30,000 characters"],
    },
    photo: { type: String, default: "" },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    categories: { type: [String], default: [] },
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);
