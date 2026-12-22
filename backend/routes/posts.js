const router = require("express").Router();
const mongoose = require("mongoose");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Image = require("../models/Image");
const { verifyToken } = require("../lib/auth");
const { httpError, cleanCategories, escapeRegex } = require("../lib/validate");

const PAGE_SIZE = 8;
const IMAGE_URL = /^\/api\/images\/([a-f0-9]{24})$/;

// Accepts only a picture that this user uploaded.
async function checkPhoto(photo, userId) {
  if (!photo) return "";
  const match = IMAGE_URL.exec(String(photo));
  const image = match && (await Image.exists({ _id: match[1], user: userId }));
  if (!image) throw httpError(400, "Upload the picture again");
  return String(photo);
}

async function removePhoto(photo, userId) {
  const match = IMAGE_URL.exec(photo || "");
  if (match) await Image.deleteOne({ _id: match[1], user: userId });
}

// The start of a post, cut at the end of a word.
function shorten(text) {
  const flat = text.replace(/\s+/g, " ");
  return flat.length <= 220 ? flat : `${flat.slice(0, 220).replace(/[\s.,;:!?]*\s\S*$/, "")}…`;
}

async function findMyPost(req) {
  const post = await Post.findById(req.params.id);
  if (!post) throw httpError(404, "Post not found");
  if (!post.user.equals(req.user._id)) throw httpError(403, "You can only change your own posts");
  return post;
}

// All posts, newest first. ?search= looks in titles, ?category= and ?user= filter, ?page= pages.
router.get("/", async (req, res) => {
  const { search, category, user } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const contains = (pattern) => mongoose.trusted({ $regex: pattern, $options: "i" });

  const filter = {};
  if (search) filter.title = contains(escapeRegex(String(search).trim()));
  if (category) filter.categories = contains(`^${escapeRegex(String(category))}$`);
  if (user) filter.user = String(user);

  const found = await Post.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE + 1)
    .populate("user", "username")
    .lean();

  const posts = found.slice(0, PAGE_SIZE).map(({ description, ...post }) => ({
    ...post,
    excerpt: shorten(description),
    minutes: Math.max(1, Math.round(description.split(/\s+/).length / 200)),
  }));
  res.json({ posts, hasMore: found.length > PAGE_SIZE });
});

router.get("/:id", async (req, res) => {
  const post = await Post.findById(req.params.id).populate("user", "username");
  if (!post) throw httpError(404, "Post not found");
  res.json(post);
});

router.post("/", verifyToken, async (req, res) => {
  const { title, description, photo, categories } = req.body || {};
  const post = await Post.create({
    title,
    description,
    photo: await checkPhoto(photo, req.user.id),
    categories: cleanCategories(categories),
    user: req.user.id, // taken from the login, never from the request
  });
  res.status(201).json(post);
});

router.put("/:id", verifyToken, async (req, res) => {
  const post = await findMyPost(req);
  const { title, description, photo, categories } = req.body || {};
  const oldPhoto = post.photo;
  if (title !== undefined) post.title = title;
  if (description !== undefined) post.description = description;
  if (categories !== undefined) post.categories = cleanCategories(categories);
  if (photo !== undefined && photo !== oldPhoto) post.photo = await checkPhoto(photo, req.user.id);
  await post.save();
  if (post.photo !== oldPhoto) await removePhoto(oldPhoto, req.user.id);
  res.json(post);
});

router.delete("/:id", verifyToken, async (req, res) => {
  const post = await findMyPost(req);
  await Comment.deleteMany({ post: post.id });
  await removePhoto(post.photo, req.user.id);
  await post.deleteOne();
  res.json({ message: "Post deleted" });
});

module.exports = router;
