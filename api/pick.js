// POST /api/pick: la IA elige una respuesta preparada cuando las palabras clave no encuentran nada (server/pick.js).
import { post } from "../server/http.js";
import { handlePick } from "../server/pick.js";

export const POST = post(handlePick);
