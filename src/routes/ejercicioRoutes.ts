import { Router } from "express";
import EjercicioController from "../controllers/EjercicioController";

const router = Router();

router.get("/paginas", EjercicioController.listarPaginas);
router.post("/respuestas", EjercicioController.guardarRespuesta);
router.get("/estudiantes/:estudianteId/progreso", EjercicioController.progreso);
router.get("/estudiantes/:estudianteId/promedio", EjercicioController.promedio);

export default router;
