// Preguntas y respuestas del chat, en primera persona y SOLO con lo que ya cuenta la web.
// Se usan cuando no hay IA configurada (o si falla) y sirven de base para el perfil de la IA
// (chat-worker/perfil.md). Lo que aún no está en la web se deriva al email: no se inventa.
//
// keys: palabras o trozos de frase que disparan la respuesta (sin tildes, en minúsculas;
// se comparan con la pregunta normalizada). Cuantas más coinciden, más puntúa.

import { contact } from "../content.js";

const EMAIL = contact.email;
// Enlaces sin "https://" para que se lean mejor (el chat los convierte en enlaces igualmente).
const short = (url) => url.replace(/^https?:\/\/(www\.)?/, "");
const LINKEDIN = short(contact.linkedin), GITHUB = short(contact.github), WHATSAPP = short(contact.whatsapp);

export const FAQ = [
  {
    id: "saludo",
    keys: ["hola", "buenas", "hello", "hi ", "hey", "buenos dias", "buenas tardes", "good morning"],
    es: "¡Hola! Soy Jose, bueno, mi versión IA. Pregúntame lo que quieras sobre mi experiencia, mi stack o mis proyectos.",
    en: "Hi! I'm Jose, well, my AI version. Ask me anything about my experience, my stack or my projects.",
  },
  {
    id: "presentacion",
    keys: ["quien eres", "presentate", "hablame de ti", "cuentame de ti", "sobre ti", "tu perfil", "resumen", "who are you", "about you", "tell me about yourself", "introduce", "summary"],
    es: "Soy Jose Mesa, full stack developer de Málaga. Llevo casi tres años construyendo Zoddak, un SaaS para agencias inmobiliarias, desde el inicio del desarrollo de la plataforma. Trabajo con PHP, MongoDB, JavaScript e IA, y antes de programar fui cocinero y comerciante.",
    en: "I'm Jose Mesa, a full stack developer from Málaga. For almost three years I've been building Zoddak, a SaaS for real estate agencies, since development of the platform began. I work with PHP, MongoDB, JavaScript and AI, and before coding I was a chef and worked in retail.",
  },
  {
    id: "experiencia",
    keys: ["experiencia", "zoddak", "trabajo actual", "donde trabajas", "empresa", "experience", "current job", "where do you work", "company"],
    es: "Trabajo como Full Stack Developer en Zoddak desde 2024, desde el inicio del desarrollo de la plataforma. Es un SaaS para agencias inmobiliarias de la Costa del Sol y la Costa Blanca, y toco todo el producto: backend, frontend, integraciones con terceros y datos.",
    en: "I've been a Full Stack Developer at Zoddak since 2024, from the start of the platform's development. It's a SaaS for real estate agencies on the Costa del Sol and Costa Blanca, and I work across the whole product: backend, frontend, third-party integrations and data.",
  },
  {
    id: "funciones",
    keys: ["que haces", "funciones", "responsabilidades", "dia a dia", "en que trabajas", "que has hecho", "logros", "what do you do", "responsibilities", "day to day", "achievements", "what have you built"],
    es: "En Zoddak he hecho un poco de todo: IA dentro del producto (informes, valoraciones y un asistente con la API de OpenAI), la migración de CodeIgniter 3 a 4 sin parar el servicio, el CRM y el MLS, integraciones con portales como Idealista e Immowelt, pagos y suscripciones con Stripe, y emails, newsletters y PDFs con Postmark.",
    en: "At Zoddak I've done a bit of everything: AI inside the product (reports, valuations and an assistant using the OpenAI API), the CodeIgniter 3 to 4 migration without downtime, the CRM and MLS, integrations with portals like Idealista and Immowelt, Stripe payments and plans, and email, newsletters and PDFs with Postmark.",
  },
  {
    id: "anos",
    keys: ["cuantos anos", "anos de experiencia", "desde cuando", "seniority", "senior", "junior", "how many years", "years of experience", "since when"],
    es: "Soy full stack desde 2024, así que llevo casi tres años, todos en Zoddak y desde el primer día del producto. En ese tiempo he trabajado en todas las capas y llevo más de 1.200 commits solo desde la migración a CodeIgniter 4.",
    en: "I've been a full stack developer since 2024, so almost three years, all of them at Zoddak and since the product's first day. In that time I've worked across every layer, with 1,200+ commits just since the migration to CodeIgniter 4.",
  },
  {
    id: "stack",
    keys: ["stack", "tecnologias", "lenguajes", "herramientas", "con que trabajas", "tech", "technologies", "languages", "tools", "what do you work with"],
    es: "Backend con PHP 8, CodeIgniter 4 y 3, APIs REST y Composer. Frontend con JavaScript, jQuery, React, HTML y CSS, Bootstrap y Leaflet. Datos con MongoDB, MySQL y Redis, e integraciones con OpenAI, Stripe y Postmark. Y en el día a día, Git, Linux, PHPUnit, Vite y Claude Code.",
    en: "Backend with PHP 8, CodeIgniter 4 and 3, REST APIs and Composer. Frontend with JavaScript, jQuery, React, HTML and CSS, Bootstrap and Leaflet. Data with MongoDB, MySQL and Redis, and integrations with OpenAI, Stripe and Postmark. Day to day: Git, Linux, PHPUnit, Vite and Claude Code.",
  },
  {
    id: "backend",
    keys: ["php", "codeigniter", "backend", "back end", "api rest", "laravel", "symfony"],
    es: "El backend es donde más horas llevo: PHP 8 con CodeIgniter 4, APIs REST y Composer. Además migré la base heredada de CodeIgniter 3 a 4 con una capa de compatibilidad, sin parar el servicio. Con otros frameworks como Laravel o Symfony no he trabajado en producción, pero el salto desde CodeIgniter es natural.",
    en: "Backend is where I've spent the most hours: PHP 8 with CodeIgniter 4, REST APIs and Composer. I also migrated the legacy CodeIgniter 3 codebase to 4 through a compatibility layer, without downtime. I haven't used other frameworks like Laravel or Symfony in production, but moving over from CodeIgniter is a natural step.",
  },
  {
    id: "frontend",
    keys: ["frontend", "front end", "react", "javascript", "jquery", "css", "html", "vue", "angular", "typescript"],
    es: "En frontend trabajo con JavaScript, jQuery, HTML y CSS, Bootstrap y mapas con Leaflet, y uso React en proyectos como este portfolio, que está hecho con React y Vite. Zoddak además es una PWA, así que también se usa en móvil.",
    en: "On the frontend I work with JavaScript, jQuery, HTML and CSS, Bootstrap and Leaflet maps, and I use React in projects like this portfolio, which is built with React and Vite. Zoddak is also a PWA, so it's used on mobile too.",
  },
  {
    id: "datos",
    keys: ["mongodb", "mongo", "mysql", "sql", "redis", "base de datos", "bases de datos", "database", "nosql"],
    es: "Trabajo con MongoDB como base principal en Zoddak, y también con MySQL y Redis. Incluye cosas como el buscador que agrega anuncios de varios portales y detecta duplicados.",
    en: "I use MongoDB as the main database at Zoddak, plus MySQL and Redis. That includes things like the search engine that aggregates listings from several portals and flags duplicates.",
  },
  {
    id: "ia",
    keys: ["inteligencia artificial", " ia", "ia ", "openai", "gpt", "chatgpt", "llm", "claude", "machine learning", "ai ", " ai", "artificial intelligence"],
    es: "He metido IA dentro de Zoddak con la API de OpenAI: informes y valoraciones de inmuebles generados automáticamente y un asistente conversacional integrado en la app, también en móvil. Y para programar uso Claude Code a diario.",
    en: "I've built AI into Zoddak with the OpenAI API: automatically generated property reports and valuations, and a conversational assistant built into the app, mobile included. And I use Claude Code daily for coding.",
  },
  {
    id: "migracion",
    keys: ["migracion", "migrar", "legacy", "heredado", "ci3", "ci4", "refactor", "migration"],
    es: "Migré la base heredada de Zoddak de CodeIgniter 3 a CodeIgniter 4 con una capa de compatibilidad, para poder hacerlo poco a poco y sin parar el servicio. Desde esa migración llevo más de 1.200 commits.",
    en: "I migrated Zoddak's legacy codebase from CodeIgniter 3 to CodeIgniter 4 through a compatibility layer, so it could be done gradually and without downtime. I've made 1,200+ commits since that migration.",
  },
  {
    id: "integraciones",
    keys: ["integracion", "integraciones", "apis", "stripe", "pagos", "idealista", "immowelt", "portales", "postmark", "email", "pdf", "integration", "payments", "portals"],
    es: "He integrado bastantes servicios: portales inmobiliarios como Idealista e Immowelt mediante feeds y APIs, pagos y suscripciones por mercado con Stripe, emails transaccionales y newsletters con Postmark, generación de PDFs y la API de OpenAI.",
    en: "I've integrated quite a few services: property portals like Idealista and Immowelt through feeds and APIs, per-market payments and plans with Stripe, transactional email and newsletters with Postmark, PDF generation and the OpenAI API.",
  },
  {
    id: "testing",
    keys: ["test", "tests", "testing", "phpunit", "calidad", "quality", "tdd"],
    es: "Escribo tests con PHPUnit en Zoddak. En una migración grande como la de CodeIgniter 3 a 4 sin parar el servicio, tener tests es lo que te deja dormir tranquilo.",
    en: "I write tests with PHPUnit at Zoddak. On a big migration like CodeIgniter 3 to 4 without downtime, tests are what let you sleep at night.",
  },
  {
    id: "proyectos",
    keys: ["proyectos", "proyecto", "embarcapp", "azoopta", "telegram", "bots", "bot", "side project", "portfolio de proyectos", "projects", "project"],
    es: "Además de Zoddak hice EmbarcApp, una plataforma donde las navieras publican puestos para alumnos recién titulados; Azoopta, una plataforma nacional de adopción de animales (ya no está en uso); y varios bots de Telegram a medida para automatizar tareas.",
    en: "Besides Zoddak I built EmbarcApp, a platform where shipping companies post jobs for newly graduated students; Azoopta, a nationwide animal adoption platform (no longer running); and several custom Telegram bots to automate tasks.",
  },
  {
    id: "trayectoria",
    keys: ["cocinero", "comerciante", "antes de programar", "cambio de carrera", "trayectoria", "como empezaste", "por que programador", "chef", "career change", "background", "how did you start"],
    es: "Antes de programar fui cocinero y comerciante. De esos años me traje trabajar bajo presión sin perder el orden y entender lo que necesita la persona que tengo delante. Internet y la informática siempre fueron lo mío, así que di el salto al desarrollo web.",
    en: "Before coding I was a chef and worked in retail. From those years I kept staying organised under pressure and understanding what the person in front of me needs. The internet and computers were always my thing, so I moved into web development.",
  },
  {
    id: "ubicacion",
    keys: ["donde vives", "ubicacion", "de donde eres", "malaga", "mijas", "ciudad", "where do you live", "location", "where are you from", "based"],
    es: "Soy de Málaga y vivo en Mijas Costa.",
    en: "I'm from Málaga and I live in Mijas Costa, on the Costa del Sol in Spain.",
  },
  {
    id: "modalidad",
    keys: ["remoto", "presencial", "hibrido", "teletrabajo", "mudarte", "reubicacion", "remote", "on site", "onsite", "hybrid", "relocate", "relocation"],
    es: `Vivo en Mijas Costa (Málaga). La modalidad (remoto, híbrido o presencial) prefiero hablarla según la oferta, así que escríbeme a ${EMAIL} y lo vemos.`,
    en: `I live in Mijas Costa (Málaga, Spain). I'd rather discuss the work setup (remote, hybrid or on-site) depending on the role, so drop me a line at ${EMAIL}.`,
  },
  {
    id: "disponibilidad",
    keys: ["disponibilidad", "disponible", "incorporacion", "incorporarte", "cuando puedes empezar", "buscando trabajo", "preaviso", "available", "availability", "notice period", "start date", "open to work", "looking for"],
    es: `Si tienes una oferta en la que encaje, me interesa escucharla. Lo de plazos e incorporación lo hablamos directamente: escríbeme a ${EMAIL}.`,
    en: `If you have a role where I'd fit, I'm happy to hear about it. Timing and start dates are best discussed directly: write to me at ${EMAIL}.`,
  },
  {
    id: "salario",
    keys: ["salario", "sueldo", "cobrar", "pretensiones", "banda salarial", "salary", "compensation", "pay ", "rate"],
    es: `Eso prefiero hablarlo en una conversación, depende mucho del puesto. Escríbeme a ${EMAIL} y lo vemos.`,
    en: `I'd rather talk about that in a conversation, it depends a lot on the role. Write to me at ${EMAIL} and we'll go over it.`,
  },
  {
    id: "formacion",
    keys: ["estudios", "formacion", "titulo", "carrera", "universidad", "bootcamp", "certificacion", "ciclo", "education", "degree", "studies", "certification"],
    es: `Eso todavía no lo he contado aquí. Te lo explico encantado si me escribes a ${EMAIL}.`,
    en: `I haven't added that here yet. I'm happy to tell you if you email me at ${EMAIL}.`,
  },
  {
    id: "idiomas",
    keys: ["ingles", "idiomas", "idioma", "english", "languages spoken", "speak"],
    es: `Soy nativo en español. Mi nivel de otros idiomas prefiero contártelo directamente: escríbeme a ${EMAIL}.`,
    en: `I'm a native Spanish speaker. For other languages, I'd rather tell you directly: write to me at ${EMAIL}.`,
  },
  {
    id: "contacto",
    keys: ["contacto", "contactar", "email", "correo", "linkedin", "github", "whatsapp", "telefono", "cv", "curriculum", "contact", "reach you", "phone", "resume"],
    es: `Lo más rápido es el email: ${EMAIL}. También estoy en LinkedIn (${LINKEDIN}), GitHub (${GITHUB}) y WhatsApp (${WHATSAPP}). Respondo rápido.`,
    en: `Email is the quickest: ${EMAIL}. I'm also on LinkedIn (${LINKEDIN}), GitHub (${GITHUB}) and WhatsApp (${WHATSAPP}). I reply fast.`,
  },
  {
    id: "aficiones",
    keys: ["aficiones", "hobbies", "tiempo libre", "videojuegos", "novela negra", "libros", "juegos", "free time", "video games", "crime novel", "fun"],
    es: "Fuera del trabajo, videojuegos y novela negra. Si ves la decoración de temporada de la web, en el Día del Libro o el Orgullo Friki se nota bastante.",
    en: "Outside work, video games and crime novels. If you catch this site's seasonal decoration on World Book Day or Geek Pride Day, it shows.",
  },
  {
    id: "forma",
    keys: ["fortalezas", "puntos fuertes", "como trabajas", "soft skills", "equipo", "presion", "por que deberia", "por que contratarte", "que aportas", "strengths", "how do you work", "team", "why should we hire", "why hire"],
    es: "Me gusta el punto en el que se juntan la lógica y el producto: que el código esté bien hecho y que además resuelva algo real. De la cocina y el comercio me traje trabajar bajo presión sin perder el orden y escuchar lo que necesita el cliente. Y en Zoddak he tocado todas las capas desde el día uno.",
    en: "I like the spot where logic meets product: code that's well built and also solves something real. From kitchens and retail I kept staying organised under pressure and listening to what the customer needs. And at Zoddak I've worked on every layer since day one.",
  },
  {
    id: "web",
    keys: ["esta web", "este portfolio", "como esta hecha", "decoracion", "temporada", "este chat", "eres una ia", "eres un bot", "eres real", "this site", "this website", "are you a bot", "are you ai", "are you real"],
    es: `Sí, soy la versión IA de Jose: respondo en primera persona a partir de lo que he contado de mi perfil. Para algo importante, mejor escríbeme a ${EMAIL}. Y la web está hecha con React y Vite, y cambia de colores y decoración según la fecha.`,
    en: `Yes, I'm Jose's AI version: I answer in first person from what I've shared about my profile. For anything important, better email me at ${EMAIL}. And the site is built with React and Vite, and its colours and decoration change with the date.`,
  },
  {
    id: "gracias",
    keys: ["gracias", "genial", "perfecto", "thanks", "thank you", "great", "perfect"],
    es: `¡A ti! Si quieres que hablemos, escríbeme a ${EMAIL}.`,
    en: `Thank you! If you'd like to talk, email me at ${EMAIL}.`,
  },
];

// Cuando nada encaja.
export const FALLBACK = {
  es: `Eso no lo tengo aquí, pero te lo cuento encantado si me escribes a ${EMAIL}. Mientras, puedes preguntarme por mi experiencia en Zoddak, mi stack o mis proyectos.`,
  en: `I don't have that here, but I'm happy to tell you if you email me at ${EMAIL}. Meanwhile, ask me about my experience at Zoddak, my stack or my projects.`,
};

// Minúsculas, sin tildes ni signos, con un espacio a cada lado (para claves como " ia").
const norm = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿?¡!.,;:()"']/g, " ").replace(/\s+/g, " ").trim()} `;
const KEYS = FAQ.map((item) => item.keys.map((k) => k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));

// Respuesta local: la entrada con más coincidencias (las claves largas pesan más).
export function localAnswer(question, lang) {
  const q = norm(question);
  let best = null, bestScore = 0;
  FAQ.forEach((item, i) => {
    let score = KEYS[i].reduce((sum, k) => (q.includes(k) ? sum + 1 + k.length / 10 : sum), 0);
    if (item.id === "saludo") score *= 0.5; // el saludo solo gana si no hay nada más
    if (score > bestScore) { best = item; bestScore = score; }
  });
  return best ? best[lang] : FALLBACK[lang];
}

// Idioma de la pregunta: un recruiter puede escribir en inglés aunque la web esté en español
// (o al revés). Cuenta palabras muy comunes de cada idioma; si empata, el de la web.
const EN = /\b(the|you|your|do|does|what|how|are|is|have|with|can|about|work|which|where|when|tell|me)\b/g;
const ES = /\b(el|la|los|las|que|tu|tus|como|cual|donde|cuando|tienes|has|eres|con|sobre|trabajas|de|en|por|y)\b/g;
export function guessLang(text, fallback) {
  const t = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const en = (t.match(EN) || []).length, es = (t.match(ES) || []).length;
  if (/[¿¡ñ]/.test(text) || es > en) return "es";
  return en > es ? "en" : fallback;
}
