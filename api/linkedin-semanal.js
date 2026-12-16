// Cada lunes prepara un borrador para LinkedIn (texto e imagen con IA) que Jose revisa en
// /admin/linkedin antes de publicarlo. Es privada: solo la lanza la programación
// "linkedin-semanal" de vercel.json, no tiene dirección pública.
import { handleSchedule } from "@vercel/schedules";
import { weeklyDraft } from "../server/admin-linkedin.js";
import { db } from "../server/http.js";

export const POST = handleSchedule(async () => {
  const sql = db();
  if (!sql) return console.error("linkedin: falta DATABASE_URL");
  await weeklyDraft(sql);
});
