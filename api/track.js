// POST /api/track: visitas, secciones vistas y clics de la web (server/store.js).
import { post } from "../server/http.js";
import { handleTrack } from "../server/store.js";

export const POST = post(handleTrack);
