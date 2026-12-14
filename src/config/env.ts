import "dotenv/config";
export const env = {
    PORT: Number(process.env.PORT) || 4000,
    APP_ENV: process.env.APP_ENV || "development",
    API_KEY: process.env.API_KEY || "default_api_key",
    WEBHOOK_VERIFY_TOKEN: process.env.WEBHOOK_VERIFY_TOKEN || "default_verify_token",
    GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
    WHATSAPP_MODO: process.env.WHATSAPP_MODO ?? "mock",
    WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN ?? "",
    WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID ?? "",
    META_APP_SECRET: process.env.META_APP_SECRET ?? "",
    SUPABASE_URL: process.env.SUPABASE_URL ?? "",
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    RESEND_API_KEY: process.env.RESEND_API_KEY ?? "",
    EMAIL_DUENA: process.env.EMAIL_DUENA ?? "",
    EMAIL_REMITENTE: process.env.EMAIL_REMINENTE ?? "",
};