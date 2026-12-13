// Runs before every test file: connects to a SEPARATE test database and empties it.
import "dotenv/config";
import mongoose from "mongoose";
import { afterAll, beforeAll } from "vitest";

const TEST_DB = "applyboard_test"; // never the real "applyboard" database

process.env.NODE_ENV = "test";
process.env.JWT_SECRET ||= "test-secret-only-used-by-the-tests";
process.env.GEMINI_API_KEY = "test-key"; // the AI tests replace fetch: Gemini is never called

async function emptyTestDatabase() {
  // Safety net: refuse to delete anything outside the test database
  if (mongoose.connection.name !== TEST_DB) throw new Error(`Refusing to empty "${mongoose.connection.name}"`);
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
}

beforeAll(async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing (in backend/.env, or in the CI settings).");
  // dbName wins over the database written in MONGO_URI → your real data is never touched
  await mongoose.connect(process.env.MONGO_URI, { dbName: TEST_DB });
  await emptyTestDatabase();
});

afterAll(async () => {
  await emptyTestDatabase();
  await mongoose.disconnect();
});
