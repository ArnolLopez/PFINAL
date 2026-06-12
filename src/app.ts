import express from "express";
import cors from "cors";
import path from "path";
import estudianteRoutes from "./routes/estudianteRoutes";
import ejercicioRoutes from "./routes/ejercicioRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/api/estudiantes", estudianteRoutes);
app.use("/api", ejercicioRoutes);

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

export default app;

if (require.main === module) {
  app.listen(3000, () => {
    console.log("Servidor corriendo en http://localhost:3000");
  });
}
