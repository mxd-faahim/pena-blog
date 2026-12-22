const router = require("express").Router();
const multer = require("multer");
const Image = require("../models/Image");
const { verifyToken } = require("../lib/auth");
const { httpError } = require("../lib/validate");

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 } });

// Looks at the first bytes of the file, because a file name can lie about its type.
function imageType(data) {
  if (data.subarray(0, 3).toString("hex") === "ffd8ff") return "image/jpeg";
  if (data.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "image/png";
  if (data.subarray(0, 4).toString() === "RIFF" && data.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

router.post("/", verifyToken, upload.single("file"), async (req, res) => {
  const type = req.file && imageType(req.file.buffer);
  if (!type) throw httpError(400, "Choose a JPG, PNG or WebP picture");
  const image = await Image.create({ data: req.file.buffer, type, user: req.user.id });
  res.status(201).json({ url: `/api/images/${image.id}` });
});

router.get("/:id", async (req, res) => {
  const image = await Image.findById(req.params.id);
  if (!image) throw httpError(404, "Picture not found");
  res.set({
    "Content-Type": image.type,
    "Cache-Control": "private, max-age=31536000, immutable", // browsers may keep it, shared caches may not
    "X-Content-Type-Options": "nosniff",
  });
  res.send(image.data);
});

module.exports = router;
