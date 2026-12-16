// /admin/linkedin: la pestaña «Mi LinkedIn» del backoffice, con contraseña (server/admin-linkedin.js).
import { linkedinGet, linkedinPost } from "../server/admin-linkedin.js";

export const GET = linkedinGet;
export const POST = linkedinPost;
