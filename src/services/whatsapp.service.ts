import { env } from "../config/env.js";
import { type ResultadoEnvio } from "../types/mensaje.types.js";

function esperar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface RespuestaMetaApi {
  messages?: Array<{ id?: string }>;
}

function normalizarTelefonoMeta(telefono: string): string {
  if (telefono.startsWith("549")) {
    return telefono.replace(/^549/, "54");
  }
  return telefono;
}

export const simularEnvioWhatsapp = async (
  telefono: string,
  mensaje: string,
): Promise<{ enviado: boolean; fecha: string }> => {
  console.log(
    `Simulando envío de WhatsApp a ${telefono} con mensaje: "${mensaje}"`,
  );
  await esperar(2000);
  if (mensaje.toLowerCase().includes("error")) {
    console.log("Error al enviar el mensaje de WhatsApp a " + telefono);
    throw new Error("Simulación de error en el envío de WhatsApp");
  }
  return { enviado: true, fecha: new Date().toISOString() };
};

export const enviarMensajeExterno = async (
  telefono: string,
  mensaje: string,
): Promise<ResultadoEnvio> => {
  const telefonoDestino = normalizarTelefonoMeta(telefono);
  console.log(
    `Enviando mensaje a ${telefonoDestino} (entrante: ${telefono}) con contenido: "${mensaje}"`,
  );

  const payloadMeta = {
    messaging_product: "whatsapp",
    to: telefonoDestino,
    type: "text",
    text: {
      preview_url: false,
      body: mensaje,
    },
  };

  if (env.WHATSAPP_MODO.trim() !== "meta") {
    console.log("[WHATSAPP MOCK] payload listo para Meta", payloadMeta);
    return {
      enviado: true,
      modo: "mock",
      idExterno: `mock-${Date.now()}`,
      fecha: new Date().toISOString(),
    };
  }

  const token = env.WHATSAPP_TOKEN.trim();
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID.trim();

  if (!token || !phoneNumberId) {
    throw new Error(
      "Faltan WHATSAPP_TOKEN o WHATSAPP_PHONE_NUMBER_ID en las variables de entorno",
    );
  }

  const url = `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payloadMeta),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const detalleError = await response.text();
    throw new Error(`Error de Meta API (${response.status}): ${detalleError}`);
  }

  const data = (await response.json()) as RespuestaMetaApi;
  return {
    enviado: true,
    modo: "meta",
    idExterno: data.messages?.[0]?.id ?? "sin-id",
    fecha: new Date().toISOString(),
  };
};