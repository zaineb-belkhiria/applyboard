import "dotenv/config"; // FIRST line: loads .env into process.env
import app from "./src/app.js";
import connectDB from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

await connectDB(); // wait for the database…
app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`); // …then accept requests
});