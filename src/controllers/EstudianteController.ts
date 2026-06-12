import { Request, Response } from "express";
import Database from "../config/database";

class EstudianteController {
  public async crear(req: Request, res: Response) {
    try {
      const { nombre, apellido } = req.body;

      if (!nombre || !apellido) {
        return res.status(400).json({ mensaje: "Escribe nombre y apellido" });
      }

      const db = Database.getInstance().getConnection();
      const [result]: any = await db.query(
        "INSERT INTO estudiantes(nombre, apellido) VALUES (?, ?)",
        [String(nombre).trim(), String(apellido).trim()]
      );

      return res.status(201).json({
        mensaje: "Estudiante registrado",
        estudiante: {
          id: result.insertId,
          nombre: String(nombre).trim(),
          apellido: String(apellido).trim(),
        },
      });
    } catch (error) {
      return res.status(500).json({ mensaje: "Error al registrar estudiante", error });
    }
  }

  public async obtener(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = Database.getInstance().getConnection();
      const [rows]: any = await db.query("SELECT * FROM estudiantes WHERE id = ?", [id]);

      if (rows.length === 0) {
        return res.status(404).json({ mensaje: "Estudiante no encontrado" });
      }

      return res.json(rows[0]);
    } catch (error) {
      return res.status(500).json({ mensaje: "Error al obtener estudiante", error });
    }
  }
}

export default new EstudianteController();
