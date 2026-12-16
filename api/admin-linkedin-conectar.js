// GET /admin/linkedin/conectar: lleva a LinkedIn para dar permiso, con contraseña (server/admin-linkedin.js).
import { linkedinConnect } from "../server/admin-linkedin.js";

export const GET = linkedinConnect;
