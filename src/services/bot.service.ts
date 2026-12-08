import { GoogleGenAI } from "@google/genai";

import { env } from "../config/env.js";
import {
  obtenerHistorial,
  guardarTurno,
  type MensajeHistorial,
} from "./memoria.service.js";

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
});
const SYSTEM_PROMPT = `
Sos el asistente automático de WhatsApp de nuestro estudio de servicios digitales.
- Precio: $1.000 por hora.
- Horario de atención: lunes a viernes de 9:00 a 18:00 hs.
- Respondé siempre en español rioplatense, con tono cordial y en máximo 3 líneas.
- Si te preguntan algo fuera de nuestros servicios o un dato que no figura acá, rechazalo amablemente y ofrecé derivar la consulta a un asesor sin inventar información.
`;

const MODELOS_GEMINI = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3-5",
];
const generarRespuestaFallback = (textoEntrante: string): string => {
  if (
    textoEntrante.includes("hola") ||
    textoEntrante.includes("buenos días") ||
    textoEntrante.includes("buenas tardes") ||
    textoEntrante.includes("buenas noches")
  ) {
    return "!hola! Soy el asistente autmoatico. podes consulstar por precios u horarios.";
  }
  if (
    textoEntrante.includes("precio") ||
    textoEntrante.includes("costo") ||
    textoEntrante.includes("valor")
  ) {
    return "El precio de nuestro servicio es de $1000 por hora.";
  }
  if (
    textoEntrante.includes("horario") ||
    textoEntrante.includes("disponibilidad") ||
    textoEntrante.includes("agenda")
  ) {
    return "Nuestro horario de atención es de lunes a viernes de 9:00 a 18:00.";
  }
  return "Gracias por tu mensaje. Escribi 'precios' o 'horarios' para ayudarte mas rapido.";
};

export const generarRespuestaBot = async (
  telefono: string,
  textoEntrante: string,
): Promise<string> => {
  const historial = await obtenerHistorial(telefono);
  const contents: MensajeHistorial[] = [
    ...historial,
    { role: "user", parts: [{ text: textoEntrante }] },
  ];
  for (const modelo of MODELOS_GEMINI) {
    try {
      const response = await ai.models.generateContent({
        model: modelo,
        contents: contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.4,
        },
      });
      const texto = response.text?.trim();
      if (texto) {
        console.log(`Respuesta generada con el modelo ${modelo}`);
        await guardarTurno(telefono, textoEntrante, texto);
        return texto;
      }
    } catch (error) {
      console.error(
        `Error al generar respuesta con el modelo ${modelo}:`,
        error,
      );
    }
  }
  console.warn(
    `No se pudo generar respuesta con los modelos disponibles. Se usará la respuesta de fallback.`,
  );
  return generarRespuestaFallback(textoEntrante);
};
