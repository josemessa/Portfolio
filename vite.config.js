import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
// En Vercel (que define VERCEL=1 al construir) la web va en la raíz del dominio;
// en GitHub Pages, dentro de /Portfolio/.
export default defineConfig({
  plugins: [react()],
  base: process.env.VERCEL ? "/" : "/Portfolio/",
})
