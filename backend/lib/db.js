const mongoose = require("mongoose");
const seed = require("./seed");

mongoose.set("sanitizeFilter", true); // blocks query injection such as {"$ne": null}

// Serverless functions can be reused, so keep one connection promise for all requests.
let ready;

module.exports = function connectDB() {
  if (!ready) {
    const url = process.env.MONGODB_URI;
    if (!url) throw new Error("MONGODB_URI is not set");
    ready = mongoose
      .connect(url, { dbName: "pena", serverSelectionTimeoutMS: 10000 })
      .then(seed)
      .catch((err) => {
        ready = undefined; // try again on the next request
        throw err;
      });
  }
  return ready;
};
