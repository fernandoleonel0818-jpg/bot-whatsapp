import { Router, type Request, type Response } from "express";
import { env } from "../config/env.js";
import { extraerMensajeEntrante } from "../services/webhook.services.js";
import { enviarMensajeExterno } from "../services/whatsapp.service.js";
import { generarRespuestaBot } from "../services/bot.service.js";
import {
  intentarRegistrarMensaje,
  liberarMensaje,
} from "../services/deduplicacion.service.js";
import { verificarFirmaMeta } from "../middlewares/verificarFirmaMeta.middleware.js";
const router = Router();

router.get("/", (req: Request, res: Response) => {
  const mode = req.query["hub.mode"];
  const verifyToken = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    verifyToken === env.WEBHOOK_VERIFY_TOKEN &&
    typeof challenge === "string"
  ) {
    console.log("Webhook verificado correctamente");
    res.status(200).send(challenge);
    return;
  } else {
    res.status(403).send("Solicitud inválida");
  }
});
router.post("/", verificarFirmaMeta, async (req: Request, res: Response) => {
  const mensaje = extraerMensajeEntrante(req.body);
  if (!mensaje) {
    console.log("No se pudo extraer un mensaje válido del payload entrante");
    res.status(200).json({ recibido: true, ignorado: true });
    return;
  }

  console.log(`Mensaje entrante de ${mensaje.de}: "${mensaje.texto}"`);

  let registrado = false;
  try {
    const esMensajeNuevo = await intentarRegistrarMensaje(mensaje.mensajeId);
    if (!esMensajeNuevo) {
      console.log(`Mensaje duplicado ignorado: ${mensaje.mensajeId}`);
      res.status(200).json({ recibido: true, duplicado: true });
      return;
    }
    registrado = true;

    const textoRespuesta = await generarRespuestaBot(mensaje.de, mensaje.texto);
    const envioExterno = await enviarMensajeExterno(mensaje.de, textoRespuesta);
    console.log("Respuesta enviada:", { envioExterno });
    res.status(200).json({
      recibido: true,
      respuesta: textoRespuesta,
      enviado: envioExterno,
    });
  } catch (error) {
    if (registrado) {
      await liberarMensaje(mensaje.mensajeId);
    }
    console.error("Error al procesar el mensaje:", error);
    res.status(200).json({ recibido: true, procesado: false });
  }
});
export default router;
