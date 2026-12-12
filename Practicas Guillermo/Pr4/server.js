const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = 3000;

// Conexión a la base de datos (pool)
const pool = mysql.createPool({
  host: "localhost",
  user: "login_user",
  password: "login_pass",
  database: "login_db",
  waitForConnections: true,
  connectionLimit: 10
});

const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// Middleware: interpreta formularios y sirve la carpeta public/
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

// Escapa HTML para no reflejar texto del usuario sin sanitizar
function esc(texto) {
  return String(texto)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Página de respuesta
function pagina(ok, mensaje) {
  const color = ok ? "green" : "red";
  const titulo = ok ? "Autenticación correcta" : "Autenticación errónea";
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>${titulo}</title></head>
<body>
  <h2 style="color:${color}">${ok ? "✔" : "✘"} ${titulo}</h2>
  <p>${mensaje}</p>
  <a href="/login.html">Volver al login</a>
</body>
</html>`;
}

app.post("/login", async (req, res) => {
  // 1. Asignar los valores recibidos a variables del backend
  const usuario = (req.body.usuario || "").trim();
  const passwordEnviado = req.body.password || "";

  console.log("=== Petición recibida ===");
  console.log("Usuario recibido:", usuario);
  console.log("Password recibido:", passwordEnviado);

  // 2. Revalidar formato (la validación del navegador se puede saltar)
  if (!regexCorreo.test(usuario) || !regexPassword.test(passwordEnviado)) {
    console.log("Formato inválido en backend");
    return res.status(400).send(pagina(false, "Formato de usuario o password inválido."));
  }

  try {
    // 3. Consultar a la BD el password del usuario (consulta parametrizada)
    console.log("Consultando base de datos...");
    const [filas] = await pool.execute(
      "SELECT password FROM usuarios WHERE usuario = ?",
      [usuario]
    );

    if (filas.length === 0) {
      console.log("Usuario no encontrado");
      return res.status(401).send(pagina(false, "Usuario o password incorrectos."));
    }

    // 4. Comparar el password de la BD con el enviado por el navegador
    const passwordBD = filas[0].password;
    console.log("Password obtenido de la BD:", passwordBD);

    if (passwordBD === passwordEnviado) {
      console.log("Autenticación CORRECTA");
      return res.send(pagina(true, `Bienvenido, ${esc(usuario)}.`));
    }

    console.log("Autenticación ERRÓNEA: password no coincide");
    return res.status(401).send(pagina(false, "Usuario o password incorrectos."));

  } catch (err) {
    console.error("Error con la base de datos:", err.message);
    return res.status(500).send(pagina(false, "Error interno del servidor."));
  }
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}/login.html`);
});