import { Router } from "express";
import multer from "multer";
import { registrar, login, perfil, logout } from "../controllers/auth.controller.js";
import {
  registrarPelicula,
  listarPeliculas,
  obtenerFoto,
  eliminarPelicula,
  editarPelicula,
} from "../controllers/pelicula.controller.js";
import { validarAuth } from "../middlewares/auth.middleware.js";

const router = Router();

const upload = multer({ storage: multer.memoryStorage() });

/**
 * @swagger
 * /api/auth/registrar:
 *   post:
 *     summary: Registra un usuario nuevo
 *     description: Guarda la contraseña con hash bcrypt. Solo se aceptan los roles ADMIN y USER.
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password, rol]
 *             properties:
 *               username:
 *                 type: string
 *                 example: norfolk
 *               password:
 *                 type: string
 *                 example: "123456"
 *               rol:
 *                 type: string
 *                 enum: [ADMIN, USER]
 *                 example: ADMIN
 *     responses:
 *       201:
 *         description: Usuario creado (no devuelve la contraseña)
 *       400:
 *         description: Faltan datos o el rol no es permitido
 *       409:
 *         description: El nombre de usuario ya está registrado
 */
router.post("/registrar", registrar);
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Inicia sesión y devuelve el token JWT
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *                 example: norfolk
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Login correcto. Copia el valor de token para el botón Authorize
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 tipo:
 *                   type: string
 *                   example: Bearer
 *                 username:
 *                   type: string
 *                 rol:
 *                   type: string
 *       401:
 *         description: Usuario o contraseña incorrectos
 */
router.post("/login", login);
/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Cierra la sesión (invalida el token)
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada
 */
router.post("/logout", logout);

// Protegidas (anyRequest().authenticated())
/**
 * @swagger
 * /api/auth/perfil:
 *   get:
 *     summary: Muestra el perfil del usuario autenticado
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del perfil con un mensaje según el rol
 *       401:
 *         description: Token no proporcionado, inválido o sesión cerrada
 */
router.get("/perfil", validarAuth, perfil);

/**
 * @swagger
 * /api/auth/backendpeliculas/registrar:
 *   post:
 *     summary: Registra una película con su póster
 *     description: Recibe un formulario multipart/form-data; la imagen se guarda como BLOB en PostgreSQL.
 *     tags: [Películas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file, titulo, director]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Imagen del póster (jpg o png)
 *               titulo:
 *                 type: string
 *                 example: Volver al futuro
 *               director:
 *                 type: string
 *                 example: Robert Zemeckis
 *     responses:
 *       201:
 *         description: Película registrada con éxito
 *       400:
 *         description: Faltan datos (file, titulo y director son obligatorios)
 *       401:
 *         description: Token no proporcionado o inválido
 *       500:
 *         description: Error al procesar el archivo
 */
router.post("/backendpeliculas/registrar", validarAuth, upload.single("file"), registrarPelicula);
/**
 * @swagger
 * /api/auth/backendpeliculas:
 *   get:
 *     summary: Obtiene la lista de películas
 *     description: La lista no incluye la foto (foto siempre viene en null); la imagen se pide aparte con /{id}/foto.
 *     tags: [Películas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de películas obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   titulo:
 *                     type: string
 *                     example: Volver al futuro
 *                   director:
 *                     type: string
 *                     example: Robert Zemeckis
 *                   mimeType:
 *                     type: string
 *                     example: image/jpeg
 *                   foto:
 *                     type: string
 *                     nullable: true
 *                     example: null
 *       401:
 *         description: Token no proporcionado o inválido
 */
router.get("/backendpeliculas", validarAuth, listarPeliculas);
/**
 * @swagger
 * /api/auth/backendpeliculas/{id}/foto:
 *   get:
 *     summary: Descarga el póster de una película
 *     tags: [Películas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Imagen del póster (binario)
 *         content:
 *           image/*:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Película no encontrada o sin foto
 */
router.get("/backendpeliculas/:id/foto", validarAuth, obtenerFoto);
/**
 * @swagger
 * /api/auth/backendpeliculas/{id}:
 *   put:
 *     summary: Actualiza una película
 *     description: La foto es opcional; si no se envía, se conservan la foto y el mime_type anteriores.
 *     tags: [Películas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película a actualizar
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [titulo, director]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Nuevo póster (opcional)
 *               titulo:
 *                 type: string
 *                 example: Volver al futuro II
 *               director:
 *                 type: string
 *                 example: Robert Zemeckis
 *     responses:
 *       200:
 *         description: Película actualizada con éxito
 *       400:
 *         description: Faltan datos (titulo y director son obligatorios)
 *       404:
 *         description: Película no encontrada
 */
router.put("/backendpeliculas/:id", validarAuth, upload.single("file"), editarPelicula);
/**
 * @swagger
 * /api/auth/backendpeliculas/{id}:
 *   delete:
 *     summary: Elimina una película
 *     tags: [Películas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película a eliminar
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Película eliminada correctamente
 *       404:
 *         description: El registro no existe
 */
router.delete("/backendpeliculas/:id", validarAuth, eliminarPelicula);

export default router;