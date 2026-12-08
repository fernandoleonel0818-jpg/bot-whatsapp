import {type Request , type Response , type NextFunction } from "express";
export const middleware404 = (_req: Request, res: Response) => {
    res.status(404).json({error: "Recurso no encontrado"});
};   
export const middlewareError = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Error global:", err);
    if (err instanceof SyntaxError) {
        res.status(400).json({error: "JSON inválido"});
        return;
    }

    const mensaje = err instanceof Error ? err.message : "Error interno del servidor";
    res.status(500).json({error:mensaje});
};