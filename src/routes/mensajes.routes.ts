import { Router, type Request, type Response } from "express";
import { apiKeyMiddleware } from "../middlewares/auth.middleware.js";
import { enviarMensajeExterno } from "../services/whatsapp.service.js";

const router = Router();

router.post(
  "/",
  apiKeyMiddleware,
  async (req: Request, res: Response, next: Function) => {
    const { telefono, mensaje } = req.body ?? {};
    if (typeof telefono !== "string" || telefono.trim().length === 0) {
      res
        .status(400)
        .json({
          error: "Teléfono es requerido y debe ser una cadena de texto",
        });
      return;
    }
    if (typeof mensaje !== "string" || mensaje.trim().length === 0) {
      res
        .status(400)
        .json({ error: "Mensaje es requerido y debe ser una cadena de texto" });
      return;
    }
    try {
      const resultado = await enviarMensajeExterno(
        telefono.trim(),
        mensaje.trim(),
      );
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  },
);

export default router;
