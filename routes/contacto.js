// routes/contacto.js
import { Router } from "express";
import { crear, listar, actualizar } from "../controllers/contactoController.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/contacto", crear);
router.get("/contacto", requireAuth, requireAdmin, listar);
router.patch("/contacto/:id", requireAuth, requireAdmin, actualizar);

export default router;



