// controllers/contactoController.js
import nodemailer from "nodemailer";
import Contacto from "../models/Contacto.js";

const sendEmails = (process.env.SEND_EMAILS || "true").toLowerCase() !== "false";

let transporter = null;
if (sendEmails) {
  try {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } catch (e) {
    console.error("[MAIL] Error creando transporter:", e);
  }
}

export const crear = async (req, res) => {
  try {
    const { nombre, correo, asunto = "", mensaje } = req.body;
    if (!nombre || !correo || !mensaje) {
      return res.status(400).json({ ok: false, error: "Campos requeridos: nombre, correo, mensaje" });
    }

    // Guarda en BD
    const doc = await Contacto.create({ nombre, correo, asunto, mensaje });

    // Enviar correo (si está habilitado)
    if (sendEmails) {
      if (!transporter) throw new Error("Mailer no inicializado (revisa SMTP_* en .env)");
      if (!process.env.CONTACT_TO) throw new Error("CONTACT_TO no definido en .env");
      if (!process.env.CONTACT_FROM) throw new Error("CONTACT_FROM no definido en .env");

      const html = `
        <h2>Nueva solicitud de contacto</h2>
        <ul>
          <li><b>Nombre:</b> ${nombre}</li>
          <li><b>Correo:</b> ${correo}</li>
          <li><b>Asunto:</b> ${asunto || "-"}</li>
        </ul>
        <p style="white-space:pre-wrap"><b>Mensaje:</b><br>${mensaje}</p>
        <hr/>
        <p>Techforge Web</p>
      `;

      try {
        const info = await transporter.sendMail({
          from: process.env.CONTACT_FROM,
          to: process.env.CONTACT_TO,
          subject: `Nuevo contacto: ${asunto || "Sin asunto"}`,
          html,
        });
        console.log("[MAIL] enviado:", info.messageId);
      } catch (e) {
        console.error("[MAIL] Error al enviar:", e);
        // No rompas la UX por el mail; ya guardamos el contacto
      }
    } else {
      console.log("[MAIL] Envío desactivado (SEND_EMAILS=false).");
    }

    return res.json({ ok: true, id: doc._id });
  } catch (err) {
    console.error("[POST /contacto] Error:", err);
    return res.status(500).json({ ok: false, error: "Error interno" });
  }
};

export const listar = async (req, res) => {
  try {
    const items = await Contacto.find().sort({ createdAt: -1 });
    return res.json({ ok: true, items });
  } catch (err) {
    console.error("[GET /contacto] Error:", err);
    return res.status(500).json({ ok: false, error: "Error interno" });
  }
};

export const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const update = {};
    if (req.body.estado) update.estado = req.body.estado;
    if (req.body.atendidoPor) update.atendidoPor = req.body.atendidoPor;
    if (req.body.notas) update.notas = req.body.notas;

    const item = await Contacto.findByIdAndUpdate(id, update, { new: true });
    if (!item) return res.status(404).json({ ok: false, error: "No encontrado" });

    return res.json({ ok: true, item });
  } catch (err) {
    console.error("[PATCH /contacto/:id] Error:", err);
    return res.status(500).json({ ok: false, error: "Error interno" });
  }
};


