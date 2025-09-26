import mongoose from "mongoose";

export async function connectDB(uri) {
  if (!uri) throw new Error("Falta MONGO_URI en variables de entorno");
  await mongoose.connect(uri, { dbName: "techforge" });
  console.log("MongoDB conectado");
}

