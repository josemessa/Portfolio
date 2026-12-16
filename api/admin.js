// GET /admin: el panel del backoffice, con contraseña (server/admin.js).
import { handleAdmin } from "../server/admin.js";

export const GET = (request) => handleAdmin(request);
