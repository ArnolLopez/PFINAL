import { Request, Response } from "express";
import Database from "../config/database";
import { getEjercicio, paginas, totalEjercicios } from "../data/ejercicios";

let dbFixApplied = false;

async function asegurarKeysBinarias(db: any) {
  if (dbFixApplied) return;
  dbFixApplied = true;

  try {
    // IMPORTANTE: utf8mb4_unicode_ci compara n y ñ como si fueran iguales.
    // Con utf8mb4_bin, p50_3_n y p50_3_ñ quedan como ejercicios diferentes.
    await db.query(
      "ALTER TABLE respuestas MODIFY pregunta_key VARCHAR(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL"
    );

    const indicesViejos = ["uq_pregunta_key", "pregunta_key", "uq_respuestas_pregunta"];
    for (const indice of indicesViejos) {
      const [rows]: any = await db.query(
        `SELECT 1
         FROM information_schema.statistics
         WHERE table_schema = DATABASE()
           AND table_name = 'respuestas'
           AND index_name = ?
         LIMIT 1`,
        [indice]
      );
      if (rows.length > 0) {
        await db.query(`ALTER TABLE respuestas DROP INDEX ${indice}`);
      }
    }

    const [existeIndice]: any = await db.query(
      `SELECT 1
       FROM information_schema.statistics
       WHERE table_schema = DATABASE()
         AND table_name = 'respuestas'
         AND index_name = 'uq_estudiante_pregunta'
       LIMIT 1`
    );

    if (existeIndice.length === 0) {
      await db.query("ALTER TABLE respuestas ADD UNIQUE KEY uq_estudiante_pregunta (estudiante_id, pregunta_key)");
    }
  } catch (error) {
    dbFixApplied = false;
    console.warn("No se pudo aplicar la corrección automática de pregunta_key:", error);
  }
}

class EjercicioController {
  public listarPaginas(_req: Request, res: Response) {
    return res.json(paginas.map((pagina) => ({
      paginaPdf: pagina.paginaPdf,
      paginaLibro: pagina.paginaLibro,
      titulo: pagina.titulo,
      imagen: pagina.imagen,
      ejercicios: pagina.ejercicios.map(({ respuesta, ...ejercicio }) => ejercicio),
    })));
  }

  public async guardarRespuesta(req: Request, res: Response) {
    try {
      const { estudiante_id, pagina_pdf, pregunta_key, respuesta } = req.body;

      if (!estudiante_id || !pagina_pdf || !pregunta_key || respuesta === undefined) {
        return res.status(400).json({ mensaje: "Faltan datos para guardar la respuesta" });
      }

      const ejercicio = getEjercicio(String(pregunta_key));
      if (!ejercicio) {
        return res.status(404).json({ mensaje: "Ejercicio no encontrado" });
      }

      const respuestaNumero = Number(respuesta);
      if (!Number.isFinite(respuestaNumero)) {
        return res.status(400).json({ mensaje: "La respuesta debe ser un número" });
      }

      const correcta = respuestaNumero === ejercicio.respuesta;
      const db = Database.getInstance().getConnection();
      await asegurarKeysBinarias(db);

      const [existente]: any = await db.query(
        "SELECT id FROM respuestas WHERE estudiante_id = ? AND BINARY pregunta_key = BINARY ? LIMIT 1",
        [estudiante_id, pregunta_key]
      );

      if (existente.length > 0) {
        return res.status(409).json({ mensaje: "Esta respuesta ya fue guardada y no se puede editar" });
      }

      await db.query(
        `INSERT INTO respuestas
        (estudiante_id, pagina_pdf, pregunta_key, pregunta, respuesta, respuesta_correcta, correcta)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [estudiante_id, pagina_pdf, pregunta_key, ejercicio.pregunta, respuestaNumero, ejercicio.respuesta, correcta]
      );

      return res.status(201).json({
        mensaje: correcta ? "¡Correcto!" : "Guardado. Intenta mejorar en el próximo ejercicio.",
        correcta,
        bloqueada: true,
      });
    } catch (error: any) {
      if (error?.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ mensaje: "Esta respuesta ya fue guardada y no se puede editar" });
      }
      return res.status(500).json({ mensaje: "Error al guardar respuesta", error });
    }
  }

  public async progreso(req: Request, res: Response) {
    try {
      const { estudianteId } = req.params;
      const db = Database.getInstance().getConnection();
      await asegurarKeysBinarias(db);
      const [rows]: any = await db.query(
        "SELECT pagina_pdf, pregunta_key, respuesta, respuesta_correcta, correcta, created_at FROM respuestas WHERE estudiante_id = ? ORDER BY id ASC",
        [estudianteId]
      );

      return res.json({ respuestas: rows });
    } catch (error) {
      return res.status(500).json({ mensaje: "Error al obtener progreso", error });
    }
  }


  public async promedio(req: Request, res: Response) {
    try {
      const { estudianteId } = req.params;
      const total = totalEjercicios();
      const db = Database.getInstance().getConnection();
      await asegurarKeysBinarias(db);
      const [rows]: any = await db.query(
        `SELECT COUNT(*) AS contestadas,
                SUM(CASE WHEN correcta = 1 THEN 1 ELSE 0 END) AS correctas
         FROM respuestas
         WHERE estudiante_id = ?`,
        [estudianteId]
      );

      const contestadas = Number(rows[0]?.contestadas ?? 0);
      const correctas = Number(rows[0]?.correctas ?? 0);
      const promedio = total > 0 ? Math.round((correctas / total) * 100) : 0;
      const promedioContestadas = contestadas > 0 ? Math.round((correctas / contestadas) * 100) : 0;

      return res.json({ total, contestadas, correctas, promedio, promedioContestadas });
    } catch (error) {
      return res.status(500).json({ mensaje: "Error al calcular promedio", error });
    }
  }
}

export default new EjercicioController();
