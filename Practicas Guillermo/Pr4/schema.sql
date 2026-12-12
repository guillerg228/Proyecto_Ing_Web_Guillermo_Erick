CREATE DATABASE IF NOT EXISTS login_db;
USE login_db;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

INSERT INTO usuarios (usuario, password) VALUES
  ('admin@correo.com', 'Admin1234'),
  ('guille@correo.com', 'Clave2026x');

-- Usuario de la aplicación con permisos mínimos
CREATE USER IF NOT EXISTS 'login_user'@'localhost' IDENTIFIED BY 'login_pass';
GRANT SELECT ON login_db.usuarios TO 'login_user'@'localhost';
FLUSH PRIVILEGES;