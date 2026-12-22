const crypto = require("crypto");
const User = require("../models/User");
const Post = require("../models/Post");

const posts = require("./samplePosts");

// Puts a few sample posts in an empty database, so the home page is not blank on day one.
module.exports = async function seed() {
  await User.init(); // makes sure usernames are unique before we add anyone
  if (await User.estimatedDocumentCount()) return;
  try {
    const user = await User.create({
      username: "Pena samples",
      email: "samples@pena.invalid",
      password: `no-login-${crypto.randomBytes(12).toString("hex")}`, // not a hash, so nobody can log in
    });
    const start = Date.now() - posts.length * 86400000;
    await Post.insertMany(
      posts.map((post, i) => {
        const date = new Date(start + i * 86400000);
        return { ...post, user: user.id, createdAt: date, updatedAt: date };
      })
    );
  } catch (err) {
    if (err.code !== 11000) throw err; // another request is already adding them
  }
};
