import { Request, Response } from "express";
import prisma from "../database/prisma.js";

// POST /api/auth/backendpeliculas/registrar
export const registrarPelicula = async (req: Request, res: Response) => {
  const { titulo, director } = req.body;
  const archivo = req.file;

  if (!archivo || !titulo || !director) {
    res.status(400).send("Faltan datos: file, titulo y director son obligatorios");
    return;
  }

  try {
    await prisma.peliculas.create({
      data: {
        titulo,
        director,
        mime_type: archivo.mimetype,
        foto: new Uint8Array(archivo.buffer),
      },
    });
    res.status(201).send("Película registrada con éxito");
  } catch (error) {
    res.status(500).send("Error al procesar el archivo");
  }
};

// GET /api/auth/backendpeliculas
export const listarPeliculas = async (req: Request, res: Response) => {
  try {
    const lista = await prisma.peliculas.findMany({
      select: { id: true, titulo: true, director: true, mime_type: true },
    });

    res.status(200).json(
      lista.map((p) => ({ id: p.id, titulo: p.titulo, director: p.director, mimeType: p.mime_type, foto: null }))
    );
  } catch (error) {
    res.status(500).send("Error al listar las películas");
  }
};

// GET /api/auth/backendpeliculas/:id/foto
export const obtenerFoto = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const pelicula = await prisma.peliculas.findUnique({ where: { id } });

    if (!pelicula || !pelicula.foto) {
      res.status(404).send("Película no encontrada");
      return;
    }

    res.setHeader("Content-Type", pelicula.mime_type ?? "application/octet-stream");
    res.status(200).send(Buffer.from(pelicula.foto));
  } catch (error) {
    res.status(500).send("Error al obtener la foto");
  }
};

// DELETE /api/auth/backendpeliculas/:id
export const eliminarPelicula = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  try {
    const existe = await prisma.peliculas.findUnique({ where: { id } });

    if (!existe) {
      res.status(404).send("El registro no existe");
      return;
    }

    await prisma.peliculas.delete({ where: { id } });
    res.status(200).send("Película eliminada correctamente");
  } catch (error) {
    res.status(500).send("Error al eliminar la película");
  }
};

// PUT /api/auth/backendpeliculas/:id
export const editarPelicula = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { titulo, director } = req.body;
  const archivo = req.file;

  if (!titulo || !director) {
    res.status(400).send("Faltan datos: titulo y director son obligatorios");
    return;
  }

  try {
    const existente = await prisma.peliculas.findUnique({ where: { id } });

    if (!existente) {
      res.status(404).send("Película no encontrada");
      return;
    }

    const foto = archivo ? Buffer.from(archivo.buffer) : existente.foto;
    const mime_type = archivo ? archivo.mimetype : existente.mime_type;

    await prisma.peliculas.update({
      where: { id },
      data: { titulo, director, foto, mime_type },
    });

    res.status(200).send("Película actualizada con éxito");
  } catch (error) {
    res.status(500).send("Error al actualizar la película");
  }
};