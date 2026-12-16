// GET /admin/datos.json: los mismos datos del panel en JSON, con contraseña (server/admin.js).
import { handleAdmin } from "../server/admin.js";

export const GET = (request) => handleAdmin(request, { asJson: true });
