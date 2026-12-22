const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./lib/db");

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(express.json({ limit: "200kb" }));
app.use(cookieParser());

// Every request needs the database, so connect first (the connection is reused).
app.use("/api", async (req, res, next) => {
  await connectDB();
  next();
});

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/images", require("./routes/images"));

app.use("/api", (req, res) => res.status(404).json({ message: "Not found" }));

// One place that turns every error into a clear message.
app.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ message: first.message });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ message: `That ${field} is already taken` });
  }
  if (err.name === "CastError") return res.status(404).json({ message: "Not found" });
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ message: "The image must be smaller than 4 MB" });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? "Something went wrong on the server" : err.message });
});

module.exports = app;
