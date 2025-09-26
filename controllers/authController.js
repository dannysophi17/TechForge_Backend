// controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

export const register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body || {};
    if (!nombre || !email || !password) {
      return res.status(400).json({ ok: false, error: "Faltan campos" });
    }

    const ya = await Usuario.findOne({ email });
    if (ya) return res.status(409).json({ ok: false, error: "Email ya registrado" });

    const hash = await bcrypt.hash(password, 10);
    const user = await Usuario.create({ nombre, email, password: hash, rol: "user" });

    res.json({ ok: true, id: user._id });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ ok: false, error: "Error interno" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await Usuario.findOne({ email });
    if (!user) return res.status(401).json({ ok: false, error: "Credenciales inválidas" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ ok: false, error: "Credenciales inválidas" });

    const token = jwt.sign(
      { id: user._id, email: user.email, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      ok: true,
      token,
      user: { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol },
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ ok: false, error: "Error interno" });
  }
};




