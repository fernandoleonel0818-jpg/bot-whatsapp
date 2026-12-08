import { env } from "../config/env.js";
import { type ResultadoEnvio } from "../types/mensaje.types.js";

function esperar(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
interface RespuestaMetaApi {
  messages?: Array<{ id?: string }>;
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
  console.log(`Enviando mensaje a ${telefono} con contenido: "${mensaje}"`);
  const payloadMeta = {
    messaging_product: "whatsapp",
    to: telefono,
    type: "text",
    text: {
      preview_url: false,
      body: mensaje,
    },
  };

  if (env.WHATSAPP_MODO !== "meta") {
    console.log("[WHATSAPP MOCK] payload listo para Meta", payloadMeta);
    return {
      enviado: true,
      modo: "mock",
      idExterno: `mock-${Date.now()}`,
      fecha: new Date().toISOString(),
    };
  }
  if (env.WHATSAPP_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    console.log("[WHATSAPP MOCK] Payload listo para Meta", payloadMeta);
    return {
      enviado: true,
      modo: "mock",
      idExterno: `mock-${Date.now()}`,
      fecha: new Date().toISOString(),
    };
  }
  if (!env.WEBHOOK_VERIFY_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    throw new Error("Faltan WHATSAPP_TOKEN o WHATSAPP_PHONE_NUMBER_ID en .env");
  }
  const url = `https://graph.facebook.com/v22.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer token-de-ejemplo",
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
