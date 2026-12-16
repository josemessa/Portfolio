// GET /admin/linkedin/callback: LinkedIn vuelve aquí tras dar permiso (server/admin-linkedin.js).
import { linkedinCallback } from "../server/admin-linkedin.js";

export const GET = linkedinCallback;
