import express, { type Request, type Response } from "express";
import { env } from "./config/env.js";
import {
  middleware404,
  middlewareError,
} from "./middlewares/error.middleware.js";
import { loggerMiddleware } from "./middlewares/logger.middleware.js";
import contactosRouter from "./routes/contactos.routes.js";
import mensajesRouter from "./routes/mensajes.routes.js";
import usuariosRouter from "./routes/usuarios.routes.js";
import webhookRouter from "./routes/webhook.routes.js";
import { type RequestConRawBody } from "./middlewares/verificarFirmaMeta.middleware.js";
import { verificarConexionDB } from "./config/supabase.js";

const app = express();
app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as RequestConRawBody).rawBody = buf;
    },
  }),
);
app.use(loggerMiddleware);
app.use("/webhook", webhookRouter);
app.get("/health", async (_req: Request, res: Response) => {
  const dbConectada = await verificarConexionDB();
  res.status(dbConectada ? 200 : 503).json({
    status: dbConectada ? "ok" : "degraded",
    environment: env.APP_ENV,
    database: dbConectada ? "connected" : "error",
  });
});
app.use("/contactos", contactosRouter);
app.use("/mensajes", mensajesRouter);
app.use("/usuarios", usuariosRouter);
app.use(middleware404);
app.use(middlewareError);
app.listen(env.PORT, () => {
  console.log(`Servidor corriendo en el puerto ${env.PORT}`);
});
