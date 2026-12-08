import {type Request , type Response , type NextFunction } from "express";
import { env } from "../config/env.js";

export const apiKeyMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const apiKey = req.headers["x-api-key"];
    if (apiKey !== env.API_KEY) {
         res.status(401).json({error: "API Key inválida"});
         return;
    }
    next();
}; 