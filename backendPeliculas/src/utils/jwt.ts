import jwt from "jsonwebtoken";

const obtenerClave = (): string => {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error("Configura JWT_SECRET en el .env con al menos 32 caracteres");
  }
  return secreto;
};

export const generarToken = (username: string, rol: string): string => {
  return jwt.sign({ rol }, obtenerClave(), { subject: username, expiresIn: "30m" });
};

export const validarToken = (token: string): jwt.JwtPayload => {
  return jwt.verify(token, obtenerClave()) as jwt.JwtPayload;
};