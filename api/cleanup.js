// Cada noche borra los datos de más de un año. Es privada: solo la lanza la programación
// "limpieza" de vercel.json, no tiene dirección pública.
import { handleSchedule } from "@vercel/schedules";
import { cleanup } from "../server/store.js";

export const POST = handleSchedule(async () => {
  await cleanup();
});
