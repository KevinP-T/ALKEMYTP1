import { crearAppConSqlite } from './app.js';
import { crearBaseDatos } from './db/sqlite.js';

const port = Number(process.env.PORT ?? 3000);
const dbPath = process.env.DB_PATH ?? './feria-andina.db';

const db = crearBaseDatos(dbPath, true, true);
const app = crearAppConSqlite(db);

app.listen(port, () => {
  console.log(`Feria Andina API escuchando en http://localhost:${port}`);
});
