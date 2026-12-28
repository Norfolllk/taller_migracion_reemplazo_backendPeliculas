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

router.post("/registrar", registrar);
router.post("/login", login);
router.post("/logout", logout);

router.get("/perfil", validarAuth, perfil);

router.post("/backendpeliculas/registrar", validarAuth, upload.single("file"), registrarPelicula);
router.get("/backendpeliculas", validarAuth, listarPeliculas);
router.get("/backendpeliculas/:id/foto", validarAuth, obtenerFoto);
router.put("/backendpeliculas/:id", validarAuth, upload.single("file"), editarPelicula);
router.delete("/backendpeliculas/:id", validarAuth, eliminarPelicula);

export default router;