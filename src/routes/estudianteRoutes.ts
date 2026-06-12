import { Router } from "express";
import EstudianteController from "../controllers/EstudianteController";

const router = Router();

router.post("/", EstudianteController.crear);
router.get("/:id", EstudianteController.obtener);

export default router;
