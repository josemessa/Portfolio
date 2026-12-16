// POST /api/log: preguntas del chat y sus respuestas (server/store.js).
import { post } from "../server/http.js";
import { handleLog } from "../server/store.js";

export const POST = post(handleLog);
