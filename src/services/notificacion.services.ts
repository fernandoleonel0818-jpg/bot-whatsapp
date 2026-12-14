import { Resend } from "resend";
import { env } from "../config/env.js";


export type DatosNotificacionInteres = {
  id: number;
  telefono: string;
  nombreCliente: string;
  tipoConsulta: string;
  detalle: string;
};

const escaparHtml = (texto: string): string =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const notificarNuevoInteres = async (
  datos: DatosNotificacionInteres,
): Promise<void> => {
  if (!env.RESEND_API_KEY || !env.EMAIL_DUENA) {
    console.warn(
      "[Notificaciones] Faltan RESEND_API_KEY o EMAIL_DUENA. se omite el envio de correo.",
    );
    return;
  }
  const resend = new Resend(env.RESEND_API_KEY);
  const telefonoLimpio = datos.telefono.replace(/\D/g, "");
  const saludoInicial = encodeURIComponent(
    `¡Hola ${datos.nombreCliente}! Te escribo de Hada Madrina por tu consulta sobre: ${datos.detalle}`,
  );
  const linkWhatsapp = `https://wa.me/${telefonoLimpio}?text=${saludoInicial}`;
  const nombreSeguro = escaparHtml(datos.nombreCliente);
  const tipoSeguro = escaparHtml(datos.tipoConsulta);
  const detalleSeguro = escaparHtml(datos.detalle);

  try {
    const { error } = await resend.emails.send({
      from: env.EMAIL_REMITENTE || "Hada Madrina Bot <onboarding@resend.dev>",
      to: env.EMAIL_DUENA,
      subject: `Nuevo lead (#${datos.id}): ${datos.nombreCliente} (${datos.tipoConsulta})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; color: #2b2b2b;">
          <h2 style="margin-bottom: 8px;">Nuevo interés desde WhatsApp</h2>
          <p style="margin-top: 0; color: #666;">Registro #${datos.id} guardado en Supabase.</p>
          <ul style="line-height: 1.6; padding-left: 18px;">
            <li><strong>Cliente:</strong> ${nombreSeguro}</li>
            <li><strong>Teléfono:</strong> +${telefonoLimpio}</li>
            <li><strong>Tipo:</strong> ${tipoSeguro}</li>
            <li><strong>Detalle:</strong> ${detalleSeguro}</li>
          </ul>
          <a
            href="${linkWhatsapp}"
            style="display: inline-block; margin-top: 12px; padding: 12px 20px; background-color: #25D366; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold;"
          >
            Responder por WhatsApp
          </a>
        </div>
      `,
    });

    if (error) {
      console.error("[Notificaciones] Error de Resend:", error);
      return;
    }

    console.log(`[Notificaciones] Aviso enviado por mail para el interés #${datos.id}`);
  } catch (error) {
    console.error("[Notificaciones] Falló el envío del correo:", error);
  }

};
