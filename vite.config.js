import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
// En Vercel (que define VERCEL=1 al construir) la web va en la raíz del dominio;
// en GitHub Pages, dentro de /Portfolio/.
// En Vercel la API del backoffice va en el mismo dominio (/api); en GitHub Pages no hay API
// y la web no registra nada. VITE_CHAT_API permite apuntar a otra dirección si hiciera falta.
const api = process.env.VITE_CHAT_API ?? (process.env.VERCEL ? "/api" : "")

export default defineConfig({
  plugins: [react()],
  base: process.env.VERCEL ? "/" : "/Portfolio/",
  define: { "import.meta.env.VITE_CHAT_API": JSON.stringify(api) },
})
