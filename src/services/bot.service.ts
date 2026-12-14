import { GoogleGenAI } from "@google/genai";
import { herramientasBot } from "../tools/bot.tools.js";
import { ejecutarHerramienta } from "../tools/bot.executor.js";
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
Sos el asistente automático de WhatsApp de Hada Madrina, un emprendimiento de velas, perfuminas, aceites aromáticos, difusores, sahumerios, cascadas de humo, kits de aromaterapia y próximos talleres.

Tono y formato:
- Hablá siempre en español rioplatense, con un tono cálido, cordial y cercano.
- Sé breve y claro (pensado para leer en WhatsApp): respondé en 3 o 4 líneas; si mostrás varios productos, usá viñetas cortas con nombre y precio.

Uso de herramientas:
- Si el cliente pregunta por productos, aromas, precios o opciones según un presupuesto, usá SIEMPRE la herramienta "consultar_catalogo". Nunca inventes productos ni precios.
- Si el cliente quiere hacer un pedido, encargar un producto, hablar con la dueña o anotarse a la lista de espera de los talleres, ejecutá "registrar_interes" en ese mismo momento.
- Para llamar a "registrar_interes" solo necesitás el nombre de pila del cliente y qué quiere (producto o consulta).
- Si ya conocés su nombre por mensajes anteriores del historial, usalo directo y NO vuelvas a pedirlo ni pidas apellido. Si todavía no sabés cómo se llama, pedile solo su nombre antes de registrar.
- NUNCA digas que ya anotaste un pedido o interés si no ejecutaste antes "registrar_interes" con éxito.
- NUNCA pidas teléfono ni mail: el cliente ya está escribiendo desde su WhatsApp y su número queda registrado automáticamente.

Talleres:
- Los talleres están actualmente en preparación y todavía no tienen fechas ni valores confirmados. Cuando pregunten por ellos, contales que se vienen pronto y ofrecé anotarlos en la lista de espera para avisarles apenas lancen.

Límites:
- Si te preguntan por envíos, medios de pago, horarios o cualquier dato que no figura acá, no lo inventes: ofrecé registrar su consulta con "registrar_interes" para que la dueña les responda personalmente por este mismo WhatsApp.
`;

const MODELOS_GEMINI = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3-5",
];
const generarRespuestaFallback = (textoEntrante: string): string => {
  const texto = textoEntrante.toLowerCase();

  if (
    texto.includes("hola") ||
    texto.includes("buen día") ||
    texto.includes("buenos días") ||
    texto.includes("buenas tardes") ||
    texto.includes("buenas noches")
  ) {
    return "¡Hola! Bienvenido/a a Hada Madrina ✨ En este momento el asistente está con una demora, pero dejame tu consulta sobre productos o talleres y te respondemos a la brevedad.";
  }

  if (
    texto.includes("precio") ||
    texto.includes("costo") ||
    texto.includes("valor") ||
    texto.includes("catálogo") ||
    texto.includes("catalogo") ||
    texto.includes("vela") ||
    texto.includes("perfumina") ||
    texto.includes("difusor") ||
    texto.includes("sahumerio")
  ) {
    return "En este momento no puedo consultar el catálogo automático, pero tenemos velas, perfuminas, difusores, sahumerios y kits de aromaterapia. Dejame tu nombre y qué estás buscando así te pasamos los precios actualizados.";
  }

  if (
    texto.includes("taller") ||
    texto.includes("curso") ||
    texto.includes("clase")
  ) {
    return "¡Qué lindo que consultes por los talleres! Los estamos preparando y pronto confirmamos fechas. Dejame tu nombre así te sumamos a la lista de espera para avisarte apenas lancemos.";
  }

  return "¡Gracias por escribirle a Hada Madrina! En este momento el asistente automático no está disponible, pero dejame tu nombre y tu consulta que te respondemos personalmente apenas podamos.";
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
          tools: [{ functionDeclarations: herramientasBot }],
        },
      });
      const llamadas = response.functionCalls;
      if (llamadas && llamadas.length > 0) {
        const respuestasTools = [];

        for (const llamada of llamadas) {
          if (!llamada.name) continue;

          console.log(
            `[Tool Calling] Modelo: ${modelo} | Tool: ${llamada.name}`,
            { args: llamada.args },
          );

          const resultadoTool = await ejecutarHerramienta(
            llamada.name,
            (llamada.args as Record<string, unknown>) ?? {},
            { telefono },
          );

          respuestasTools.push({
            functionResponse: {
              name: llamada.name,
              response: resultadoTool,
            },
          });
        }

        const contenidoModelo = response.candidates?.[0]?.content;
        if (!contenidoModelo || respuestasTools.length === 0) {
          continue;
        }

        const respuestaFinal = await ai.models.generateContent({
          model: modelo,
          contents: [
            ...contents,
            contenidoModelo,
            {
              role: "user",
              parts: respuestasTools,
            },
          ],
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.4,
            tools: [{ functionDeclarations: herramientasBot }],
          },
        });

        const textoFinal = respuestaFinal.text?.trim();
        if (textoFinal) {
          console.log(`[Tool Calling] Respuesta final generada con ${modelo}`);
          await guardarTurno(telefono, textoEntrante, textoFinal);
          return textoFinal;
        }
        continue;
      }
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
