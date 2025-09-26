import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

// (Las rutas las creamos en el siguiente paso)
import authRoutes from "./routes/auth.js";
import contactoRoutes from "./routes/contacto.js";

dotenv.config();

const app = express();

// Ajusta tus dominios permitidos (agrega el .vercel.app real)
const ALLOWED_ORIGINS = [
  "http://127.0.0.1:5500",
  "http://localhost:3000",
  "http://localhost:5173",
  "https://techforges.com",
  "https://www.techforges.com",
  "https://<TU-PROYECTO>.vercel.app"
];

app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

// Rutas (las implementamos en el siguiente paso)
app.use("/api", authRoutes);
app.use("/api", contactoRoutes);

// Healthcheck
app.get("/api/health", (_, res) => res.json({ ok: true, ts: Date.now() }));

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(PORT, () => console.log(`API escuchando en :${PORT}`));
  } catch (err) {
    console.error("Error iniciando API:", err);
    process.exit(1);
  }
})();


