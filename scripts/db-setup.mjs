// Crea las tablas del backoffice en Neon (se puede repetir sin miedo: no borra nada).
// Uso: vercel env pull .env.local && npm run db:setup

import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("Falta DATABASE_URL. Ejecuta antes: vercel env pull .env.local");
  process.exit(1);
}
const sql = neon(url);
const schema = await readFile(new URL("../server/schema.sql", import.meta.url), "utf8");
const statements = schema.replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
for (const s of statements) await sql.query(s);
console.log(`Base de datos lista (${statements.length} instrucciones).`);
