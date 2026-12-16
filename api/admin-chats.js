// POST /admin/chats/borrar: borra una conversación del chat o todas, con contraseña (server/admin.js).
import { deleteChats } from "../server/admin.js";

export const POST = deleteChats;
