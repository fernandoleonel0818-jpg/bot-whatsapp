import { env } from "../config/env.js";
import type { Request, Response, NextFunction } from "express";
import { error } from "node:console";
import crypto from "node:crypto";

export interface RequestConRawBody extends Request {
  rawBody?: Buffer;
}

export const verificarFirmaMeta = (
  req: RequestConRawBody,
  res: Response,
  next: NextFunction,
): void => {
  if (!env.META_APP_SECRET) {
    console.warn(
      "META_APP_SECRET no configurado: omitiendo verificacion de firma.",
    );
    next();
    return;
  }
  const firmaRecibida = req.headers["x-hub-signature-256"];
  if (
    typeof firmaRecibida !== "string" ||
    !firmaRecibida.startsWith("sha256=") ||
    !req.rawBody
  ) {
    console.error("Webhook rechazado (401): firma ausente o rawBody faltante", {
      tieneFirma: Boolean(firmaRecibida),
      tieneRawBody: Boolean(req.rawBody),
    });
    res.status(401).json({ error: "Firma de Meta ausente o invalida" });
    return;
  }
  const hashEsperado = crypto
    .createHmac("sha256", env.META_APP_SECRET)
    .update(req.rawBody)
    .digest("hex");
  const firmaEsperada = `sha256=${hashEsperado}`;
  const bufferRecibido = Buffer.from(firmaRecibida, "utf8");
  const bufferEsperado = Buffer.from(firmaEsperada, "utf8");

  if (
    bufferRecibido.length !== bufferEsperado.length ||
    !crypto.timingSafeEqual(bufferEsperado, bufferRecibido)
  ) {
    console.error(
      "Webhook rechazado (401): firma HMAC inválida (revisá META_APP_SECRET en Render)",
    );
    res.status(401).json({ error: "Firma de Meta invalida" });
    return;
  }
  next();
};
