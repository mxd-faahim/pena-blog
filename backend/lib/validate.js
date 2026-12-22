const httpError = (status, message) => Object.assign(new Error(message), { status });

function checkPassword(password) {
  if (typeof password !== "string" || password.length < 6) {
    throw httpError(400, "The password needs at least 6 characters");
  }
  if (Buffer.byteLength(password) > 72) {
    throw httpError(400, "The password can have at most 72 characters");
  }
}

// Trims categories and removes empty and repeated ones.
function cleanCategories(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list
    .map((c) => String(c).trim().slice(0, 30))
    .filter((c) => c && !seen.has(c.toLowerCase()) && seen.add(c.toLowerCase()))
    .slice(0, 6);
}

// Makes typed text safe to use inside a regular expression.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = { httpError, checkPassword, cleanCategories, escapeRegex };
