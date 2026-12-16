// GET /admin/datos.json: los mismos datos del panel en JSON, con contraseña (server/admin.js).
import { statsJson } from "../server/admin.js";

export const GET = statsJson;
