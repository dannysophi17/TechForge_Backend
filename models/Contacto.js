// models/Contacto.js
import mongoose from "mongoose";

const ContactoSchema = new mongoose.Schema(
  {
    nombre:  { type: String, required: true, trim: true },
    correo:  { type: String, required: true, trim: true, lowercase: true },
    asunto:  { type: String, default: "", trim: true },
    mensaje: { type: String, required: true, trim: true },
    estado:  { type: String, enum: ["nuevo", "en_proceso", "respondido"], default: "nuevo" },
    atendidoPor: { type: String, default: "" },
    notas: { type: String, default: "" },
  },
  { timestamps: true }
);

// Evita OverwriteModelError en recargas de nodemon:
export default mongoose.models.Contacto || mongoose.model("Contacto", ContactoSchema);


