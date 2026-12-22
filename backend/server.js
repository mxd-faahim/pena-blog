// Starts the API on your own computer. On Vercel, api/index.js is used instead.
require("dotenv").config({ quiet: true });
const app = require("./app");

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API is running on http://localhost:${port}`));
