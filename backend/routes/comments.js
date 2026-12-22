const router = require("express").Router();
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const { verifyToken } = require("../lib/auth");
const { httpError } = require("../lib/validate");

async function findMyComment(req) {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw httpError(404, "Comment not found");
  if (!comment.user.equals(req.user._id)) throw httpError(403, "You can only change your own comments");
  return comment;
}

router.get("/post/:postId", async (req, res) => {
  const comments = await Comment.find({ post: req.params.postId })
    .sort({ createdAt: 1 })
    .populate("user", "username");
  res.json(comments);
});

router.post("/", verifyToken, async (req, res) => {
  const { comment, postId } = req.body || {};
  const post = await Post.findById(String(postId));
  if (!post) throw httpError(404, "Post not found");
  const saved = await Comment.create({ comment, post: post.id, user: req.user.id });
  res.status(201).json(await saved.populate("user", "username"));
});

router.put("/:id", verifyToken, async (req, res) => {
  const comment = await findMyComment(req);
  comment.comment = (req.body || {}).comment;
  await comment.save();
  res.json(await comment.populate("user", "username"));
});

router.delete("/:id", verifyToken, async (req, res) => {
  const comment = await findMyComment(req);
  await comment.deleteOne();
  res.json({ message: "Comment deleted" });
});

module.exports = router;
