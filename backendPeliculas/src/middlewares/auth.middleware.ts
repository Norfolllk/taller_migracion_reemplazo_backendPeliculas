import { Request, Response, NextFunction } from "express";
import { validarToken } from "../utils/jwt.js";
import { estaInvalidado } from "../services/tokenBlacklist.js";

export interface CustomRequest extends Request {
  usuario?: { username: string; rol: string };
}

export const validarAuth = (req: CustomRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).send("Token no proporcionado");
    return;
  }

  const token = authHeader.split(" ")[1] as string;

  if (estaInvalidado(token)) {
    res.status(401).send("Acceso denegado: Sesion Cerrada");
    return;
  }

  try {
    const datos = validarToken(token);
    req.usuario = { username: String(datos.sub), rol: String(datos.rol) };
    next();
  } catch (error) {
    res.status(401).send("Token inválido o expirado");
  }
};