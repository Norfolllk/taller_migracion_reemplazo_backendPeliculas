import { Request, Response } from "express";
import bcrypt from "bcrypt";
import prisma from "../database/prisma.js";
import { generarToken } from "../utils/jwt.js";
import { invalidarToken } from "../services/tokenBlacklist.js";
import { CustomRequest } from "../middlewares/auth.middleware.js";

const ROLES_PERMITIDOS = ["ADMIN", "USER"];

// POST /api/auth/registrar
export const registrar = async (req: Request, res: Response) => {
  const { username, password, rol } = req.body ?? {};

  try {
    if (!username || !String(username).trim() || !password || !String(password).trim()) {
      res.status(400).send("El usuario y la contraseña son obligatorios");
      return;
    }
    if (!rol || !ROLES_PERMITIDOS.includes(rol)) {
      res.status(400).send("Rol no permitido: solo se acepta ADMIN o USER");
      return;
    }

    const existe = await prisma.usuarios.findUnique({ where: { username } });
    if (existe) {
      res.status(409).send("El nombre de usuario ya está registrado");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const nuevo = await prisma.usuarios.create({
      data: { username, password: passwordHash, rol },
    });

    res.status(201).json({ id: nuevo.id, username: nuevo.username, rol: nuevo.rol });
  } catch (error) {
    res.status(500).send("Error al registrar usuario");
  }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body ?? {};

  try {
    const usuario = username ? await prisma.usuarios.findUnique({ where: { username } }) : null;

    const correcto = usuario && password ? await bcrypt.compare(password, usuario.password) : false;

    if (!usuario || !correcto) {
      res.status(401).send("Usuario o contraseña incorrectos");
      return;
    }

    const token = generarToken(usuario.username, usuario.rol);
    res.status(200).json({ token, tipo: "Bearer", username: usuario.username, rol: usuario.rol });
  } catch (error) {
    res.status(500).send("Error interno del servidor");
  }
};

// GET /api/auth/perfil
export const perfil = (req: CustomRequest, res: Response) => {
  const { username, rol } = req.usuario!;

  let mensaje: string;
  if (rol === "ADMIN") {
    mensaje = `Bienvenido voluntario ${username}. Tienes acceso como administrador.`;
  } else if (rol === "USER") {
    mensaje = `Bienvenido adoptante ${username}. Puedes consultar tu perfil.`;
  } else {
    mensaje = `Bienvenido ${username}`;
  }

  res.status(200).json({ username, rol, mensaje });
};

// POST /api/auth/logout
export const logout = (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    invalidarToken(authHeader.substring(7));
  }
  res.status(200).json({ mensaje: "Sesión cerrada" });
};