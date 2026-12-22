const mongoose = require("mongoose");

// Vercel has no permanent disk, so uploaded pictures are kept in MongoDB.
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    type: { type: String, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Image", imageSchema);
