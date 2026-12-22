const jwt = require("jsonwebtoken");
const User = require("../models/User");
const getSecret = require("./secret");

const COOKIE = "token";
const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true, // JavaScript in the page can't read it
  sameSite: "lax",
  secure: Boolean(process.env.VERCEL),
  path: "/",
});

async function signIn(res, user) {
  const token = jwt.sign({ id: user.id }, await getSecret(), { expiresIn: "3d" });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: THREE_DAYS });
}

const signOut = (res) => res.clearCookie(COOKIE, cookieOptions());

async function currentUser(req) {
  const token = req.cookies[COOKIE];
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, await getSecret(), { algorithms: ["HS256"] });
    return await User.findById(id);
  } catch (err) {
    if (err instanceof jwt.JsonWebTokenError) return null; // also covers expired tokens
    throw err;
  }
}

// Middleware: only lets logged-in users through.
async function verifyToken(req, res, next) {
  req.user = await currentUser(req);
  if (!req.user) return res.status(401).json({ message: "Log in to do that" });
  next();
}

module.exports = { signIn, signOut, currentUser, verifyToken };
