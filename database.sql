CREATE DATABASE IF NOT EXISTS bd_matematicas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bd_matematicas;

CREATE TABLE IF NOT EXISTS estudiantes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  apellido VARCHAR(80) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS respuestas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estudiante_id INT NOT NULL,
  pagina_pdf INT NOT NULL,
  pregunta_key VARCHAR(40) NOT NULL,
  pregunta VARCHAR(255) NOT NULL,
  respuesta INT NOT NULL,
  respuesta_correcta INT NOT NULL,
  correcta TINYINT(1) NOT NULL DEFAULT 0,
  bloqueada TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_estudiante_pregunta (estudiante_id, pregunta_key),
  CONSTRAINT fk_respuestas_estudiantes
    FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id)
    ON DELETE CASCADE
);
