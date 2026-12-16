// De lunes a viernes a las 9:00: publica en LinkedIn lo que Jose dejó programado y, si han
// pasado 14 días desde el último, prepara un borrador nuevo para que lo revise en /admin/linkedin.
// Es privada: solo la lanza la programación "linkedin-diario" de vercel.json, no tiene dirección pública.
import { handleSchedule } from "@vercel/schedules";
import { dailyJob } from "../server/admin-linkedin.js";
import { db } from "../server/http.js";

export const POST = handleSchedule(async () => {
  const sql = db();
  if (!sql) return console.error("linkedin: falta DATABASE_URL");
  await dailyJob(sql);
});
