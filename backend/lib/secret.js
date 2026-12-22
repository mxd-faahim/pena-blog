const crypto = require("crypto");
const mongoose = require("mongoose");

const Setting = mongoose.model(
  "Setting",
  new mongoose.Schema({ _id: String, value: String })
);

let cached;

// The secret that signs login tokens. It comes from JWT_SECRET, or is made once and stored.
module.exports = async function getSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!cached) {
    const read = () => Setting.findById("jwtSecret");
    let doc = await read();
    if (!doc) {
      await Setting.create({ _id: "jwtSecret", value: crypto.randomBytes(48).toString("hex") }).catch((err) => {
        if (err.code !== 11000) throw err; // another request made it first
      });
      doc = await read();
    }
    cached = doc.value;
  }
  return cached;
};
