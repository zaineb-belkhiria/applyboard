import mongoose from "mongoose";

// Connects to MongoDB. If it fails, the server stops (no point running without a database).
export default async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connecté :", mongoose.connection.host);
  } catch (error) {
    console.error("Erreur de connexion à MongoDB :", error.message);
    process.exit(1);
  }
}