import {type WebhookPayload,  type MensajeEntrante }from "../types/webhook.types.js";
export const extraerMensajeEntrante = (payload: WebhookPayload): MensajeEntrante | null => {
    const mensaje= payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!mensaje || mensaje.type !== "text" || !mensaje.text?.body || !mensaje.from || !mensaje.id){
        return null;
    }
    return {
        mensajeId: mensaje.id,
        de: mensaje.from,
        texto: mensaje.text.body,
        timestamp: mensaje.timestamp ?? ""
    }; 
} 