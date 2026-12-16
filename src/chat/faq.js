// Preguntas y respuestas del chat, en primera persona y SOLO con lo que ya cuenta la web.
// El chat responde siempre con ellas: primero por palabras clave y, si no encuentra nada, una IA
// elige cuál encaja (server/pick.js), sin redactar texto. Lo que aún no está aquí se deriva al email.
//
// keys: palabras o trozos de frase que disparan la respuesta (sin tildes, en minúsculas;
// se comparan con la pregunta normalizada). Cuantas más coinciden, más puntúa.

import { contact } from "../content.js";

const EMAIL = contact.email;
// Enlaces sin "https://" para que se lean mejor (el chat los convierte en enlaces igualmente).
const short = (url) => url.replace(/^https?:\/\/(www\.)?/, "");
const LINKEDIN = short(contact.linkedin), WHATSAPP = short(contact.whatsapp), TELEGRAM = short(contact.telegram);

export const FAQ = [
  {
    id: "saludo",
    keys: ["hola", "buenas", "hello", "hi ", "hey", "buenos dias", "buenas tardes", "good morning"],
    es: "¡Hola! Soy Jose, bueno, mi versión IA. Pregúntame lo que quieras sobre mi experiencia, mi stack o mis proyectos.",
    en: "Hi! I'm Jose, well, my AI version. Ask me anything about my experience, my stack or my projects.",
  },
  {
    id: "presentacion",
    keys: ["quien eres", "quien es jose", "jose mesa", "who is jose", "presentate", "hablame de ti", "cuentame de ti", "sobre ti", "tu perfil", "resumen", "who are you", "about you", "tell me about yourself", "introduce", "summary"],
    es: "Soy Jose Messa, full stack developer de Málaga. Llevo casi tres años construyendo Zoddak, un SaaS para agencias inmobiliarias, desde el inicio del desarrollo de la plataforma. Trabajo con PHP, MongoDB, JavaScript e IA, y antes de programar fui cocinero y comerciante. También estoy abierto a trabajos freelance.",
    en: "I'm Jose Messa, a full stack developer from Málaga. For almost three years I've been building Zoddak, a SaaS for real estate agencies, since development of the platform began. I work with PHP, MongoDB, JavaScript and AI, and before coding I was a chef and worked in retail. I'm also open to freelance work.",
  },
  {
    id: "experiencia",
    keys: ["experiencia", "zoddak", "trabajo actual", "donde trabajas", "empresa", "experience", "current job", "where do you work", "company"],
    es: "Trabajo como Full Stack Developer en Zoddak desde 2024 y he construido la plataforma desde sus inicios. Es un SaaS para agencias inmobiliarias de la Costa del Sol y la Costa Blanca, y toco todo el producto: backend, frontend, integraciones con terceros y datos.",
    en: "I've been a Full Stack Developer at Zoddak since 2024, and I've built the platform from its very beginning. It's a SaaS for real estate agencies on the Costa del Sol and Costa Blanca, and I work across the whole product: backend, frontend, third-party integrations and data.",
  },
  {
    id: "funciones",
    keys: ["que haces", "funciones", "responsabilidades", "dia a dia", "en que trabajas", "que has hecho", "logros", "what do you do", "responsibilities", "day to day", "achievements", "what have you built", "what did you build", "que construiste", "que has construido", "que has desarrollado"],
    es: "Zoddak lo he construido desde sus inicios, y he trabajado en todas sus partes: IA integrada (informes, valoraciones y un chatbot avanzado con la API de OpenAI), la migración de CodeIgniter 3 a 4 sin parar el servicio, el CRM y el MLS, integraciones con portales inmobiliarios (publicación de inmuebles y captura de leads), pagos y suscripciones con Stripe, y emails, newsletters y PDFs con Postmark.",
    en: "I've built Zoddak from its very beginning, and I've worked on every part of it: built-in AI (reports, valuations and an advanced chatbot using the OpenAI API), the CodeIgniter 3 to 4 migration without downtime, the CRM and MLS, portal integrations (publishing listings and capturing leads), Stripe payments and plans, and email, newsletters and PDFs with Postmark.",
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
    es: "En el trabajo, backend con PHP 8, CodeIgniter 4 y 3, APIs REST y Composer. Frontend con JavaScript, jQuery, React, HTML y CSS, Bootstrap y Leaflet. Datos con MongoDB, MySQL y Redis, e integraciones con OpenAI, Stripe y Postmark. Y en el día a día, Git, Linux, PHPUnit, Vite y Claude Code. En mis proyectos propios he trabajado sobre todo con React y Node.js.",
    en: "At work, backend with PHP 8, CodeIgniter 4 and 3, REST APIs and Composer. Frontend with JavaScript, jQuery, React, HTML and CSS, Bootstrap and Leaflet. Data with MongoDB, MySQL and Redis, and integrations with OpenAI, Stripe and Postmark. Day to day: Git, Linux, PHPUnit, Vite and Claude Code. In my own projects I've mostly worked with React and Node.js.",
  },
  {
    id: "backend",
    keys: ["php", "codeigniter", "backend", "back end", "api rest", "laravel", "symfony"],
    es: "El backend es donde más horas llevo: PHP 8 con CodeIgniter 4, APIs REST y Composer. Además migré la base heredada de CodeIgniter 3 a 4 con una capa de compatibilidad, sin parar el servicio. También he trabajado con Node.js en mi formación y en proyectos propios como EmbarcApp y Azoopta. Con Laravel o Symfony no he trabajado en producción, aunque el paso desde CodeIgniter es natural.",
    en: "Backend is where I've spent the most hours: PHP 8 with CodeIgniter 4, REST APIs and Composer. I also migrated the legacy CodeIgniter 3 codebase to 4 through a compatibility layer, without downtime. I've also worked with Node.js in my training and in my own projects such as EmbarcApp and Azoopta. I haven't used Laravel or Symfony in production, though moving over from CodeIgniter is a natural step.",
  },
  {
    id: "reactnode",
    keys: ["react", "reactjs", "node", "nodejs", "express", "experiencia con react", "experiencia con node", "react y node", "experience with react", "experience with node"],
    es: "React y Node.js son lo que más usé en mi formación en Code Space Academy y con lo que desarrollé proyectos propios como EmbarcApp y Azoopta. En Zoddak el stack es PHP con CodeIgniter, MongoDB y JavaScript, aunque este portfolio, por ejemplo, está hecho con React y Vite.",
    en: "React and Node.js are what I used most during my training at Code Space Academy, and I built my own projects such as EmbarcApp and Azoopta with them. At Zoddak the stack is PHP with CodeIgniter, MongoDB and JavaScript, although this portfolio, for example, is built with React and Vite.",
  },
  {
    id: "frontend",
    keys: ["frontend", "front end", "javascript", "jquery", "css", "html"],
    es: "En el trabajo uso sobre todo JavaScript, jQuery, HTML y CSS, Bootstrap y mapas con Leaflet. React es lo que más usé en mi formación y en proyectos propios como EmbarcApp, Azoopta o este mismo portfolio, hecho con React y Vite. Zoddak además es una PWA, así que también se usa en móvil.",
    en: "At work I mainly use JavaScript, jQuery, HTML and CSS, Bootstrap and Leaflet maps. React is what I used most in my training and in my own projects such as EmbarcApp, Azoopta and this portfolio, built with React and Vite. Zoddak is also a PWA, so it's used on mobile too.",
  },
  {
    id: "datos",
    keys: ["mongodb", "mongo", "mysql", "sql", "redis", "base de datos", "bases de datos", "database", "nosql"],
    es: "Trabajo con MongoDB como base principal en Zoddak, y también con MySQL y Redis. Incluye cosas como el buscador que agrega anuncios de varios portales y detecta duplicados.",
    en: "I use MongoDB as the main database at Zoddak, plus MySQL and Redis. That includes things like the search engine that aggregates listings from several portals and flags duplicates.",
  },
  {
    id: "ia",
    keys: ["inteligencia artificial", " ia ", "con ia", "haces con ia", "openai", "gpt", "chatgpt", "llm", "claude", "machine learning", " ai ", "artificial intelligence"],
    es: "He metido IA dentro de Zoddak con la API de OpenAI: informes y valoraciones de inmuebles generados automáticamente y un chatbot avanzado que permite usar las funciones más complejas de la plataforma con una simple conversación, también en móvil. Y para programar uso Claude Code a diario.",
    en: "I've built AI into Zoddak with the OpenAI API: automatically generated property reports and valuations, and an advanced chatbot that lets users handle the platform's most complex features through a simple conversation, mobile included. And I use Claude Code daily for coding.",
  },
  {
    id: "migracion",
    keys: ["migracion", "migrar", "legacy", "heredado", "ci3", "ci4", "refactor", "migration"],
    es: "Migré la base heredada de Zoddak de CodeIgniter 3 a CodeIgniter 4 con una capa de compatibilidad, para poder hacerlo poco a poco y sin parar el servicio. Desde esa migración llevo más de 1.200 commits.",
    en: "I migrated Zoddak's legacy codebase from CodeIgniter 3 to CodeIgniter 4 through a compatibility layer, so it could be done gradually and without downtime. I've made 1,200+ commits since that migration.",
  },
  {
    id: "webs",
    keys: ["webs para agencias", "paginas web", "pagina web", "microsite", "microsites", "dominio propio", "idea propia", "ideas propias", "iniciativa propia", "plugin", "wordpress", "agency websites", "websites for agencies", "own idea", "your own idea", "custom domain"],
    es: "Una de las ideas que propuse yo en Zoddak fue un servicio de webs para agencias pequeñas que no pueden permitirse encargar una a medida. Desde la plataforma pueden contratar una web totalmente personalizable, con home y blog, un buscador de obra nueva y un escaparate de su cartera, bajo el dominio de Zoddak o el suyo propio. Para las agencias que ya tienen web, hice un plugin de WordPress que la conecta con Zoddak. Puedes ver un ejemplo en https://agency.zoddak.com/mre-agency/",
    en: "One of the ideas I proposed myself at Zoddak was a website service for small agencies that can't afford a custom-built site. From the platform they can sign up for a fully customizable website, with a home page and blog, a new-build search and a showcase of their listings, on a Zoddak domain or their own. For agencies that already have a website, I built a WordPress plugin that connects it to Zoddak. You can see an example at https://agency.zoddak.com/mre-agency/",
  },
  {
    id: "crm",
    keys: ["crm", "mls", "leads", "contactos", "agenda", "calendario", "compartir inmuebles", "asociaciones", "multiple listing", "contacts", "calendar", "share listings"],
    es: "En Zoddak desarrollé el CRM y el MLS. El CRM gestiona contactos y leads, que se asignan a cada agente, con importación y exportación, documentos, historial de actividad y una agenda con calendario y tablero de eventos. El MLS permite a las agencias compartir inmuebles entre ellas, incluidos los MLS de asociaciones inmobiliarias con sus propias normas, y tiene permisos de comercialización, control de qué agencias ven tus inmuebles y búsquedas guardadas con sus coincidencias.",
    en: "At Zoddak I built the CRM and the MLS. The CRM handles contacts and leads, assigned to each agent, with import and export, documents, activity history and a diary with a calendar and an events board. The MLS lets agencies share listings with each other, including real estate association MLSs with their own rules, and it has selling permissions, control over which agencies see your listings, and saved searches with their matches.",
  },
  {
    id: "codigo",
    keys: ["github", "gitlab", "repositorio", "repositorios", "tu codigo", "ver codigo", "codigo fuente", "repo", "repos", "source code", "your code", "repository", "repositories"],
    es: `Casi todo mi trabajo está en Zoddak, y su código es privado, así que no lo tengo publicado. Si quieres, te enseño cómo trabajo en una llamada o te cuento en detalle cualquiera de los proyectos. Puedes escribirme a ${EMAIL}.`,
    en: `Almost all my work is at Zoddak, and its code is private, so it isn't published. If you like, I can show you how I work on a call or walk you through any of the projects in detail. You can email me at ${EMAIL}.`,
  },
  {
    id: "valorador",
    keys: ["valorador", "valoracion", "valoraciones", "valorar", "tasacion", "tasar", "testigos", "comparables", "valuation", "valuations", "appraisal"],
    es: "Desarrollé el valorador de inmuebles de Zoddak. Localiza la vivienda por referencia catastral o por dirección, permite delimitar la zona en el mapa con un radio, un polígono o por barrios, y la compara con testigos de anuncios de portales, del MLS y de obra nueva. A partir de ahí calcula el valor de mercado y una horquilla entre venta rápida y oferta alta, y genera un informe en PDF con la imagen de la agencia, mapas y varias plantillas. El chatbot de la plataforma también puede preparar valoraciones con el mismo motor.",
    en: "I built Zoddak's property valuation tool. It finds the property by cadastral reference or address, lets you mark the area on the map with a radius, a polygon or by district, and compares it with comparables from portal listings, the MLS and new developments. From there it works out the market value and a range between a quick sale and a high offer, and produces a PDF report with the agency's branding, maps and several templates. The platform's chatbot can also prepare valuations using the same engine.",
  },
  {
    id: "integraciones",
    keys: ["integracion", "integraciones", "apis", "stripe", "pagos", "idealista", "immowelt", "fotocasa", "pisos.com", "habitaclia", "kyero", "portales", "postmark", "email", "pdf", "integration", "payments", "portals", "addons", "add-ons", "suscripciones", "subscriptions", "catastro", "cadastre", "google", "maps", "recaptcha", "openstreetmap", "imap"],
    es: "He integrado bastantes servicios: portales inmobiliarios, publicando inmuebles mediante feeds y APIs y capturando automáticamente los leads que llegan por email desde Idealista, Fotocasa, Pisos.com, Habitaclia o Kyero para meterlos en el CRM, pagos y suscripciones por mercado con Stripe, emails transaccionales y newsletters con Postmark, generación de PDFs y la API de OpenAI. También he trabajado con la API del Catastro para localizar inmuebles por referencia catastral y mostrar su cartografía, con los servicios de Google (Maps, Places, Translate y reCAPTCHA), geocodificación con OpenStreetMap, sincronización de correo por IMAP y un plugin de WordPress para que las agencias muestren sus inmuebles en su propia web.",
    en: "I've integrated quite a few services: property portals, publishing listings through feeds and APIs and automatically capturing the leads that arrive by email from Idealista, Fotocasa, Pisos.com, Habitaclia or Kyero into the CRM, per-market payments and plans with Stripe, transactional email and newsletters with Postmark, PDF generation and the OpenAI API. I've also worked with the Spanish Cadastre API to locate properties by their cadastral reference and show its maps, Google services (Maps, Places, Translate and reCAPTCHA), OpenStreetMap geocoding, IMAP email sync, and a WordPress plugin so agencies can show their listings on their own websites.",
  },
  {
    id: "testing",
    keys: ["test", "tests", "testing", "phpunit", "calidad", "quality", "tdd"],
    es: "Escribo tests con PHPUnit en Zoddak. En una migración grande como la de CodeIgniter 3 a 4 sin parar el servicio, tener tests es lo que te deja dormir tranquilo.",
    en: "I write tests with PHPUnit at Zoddak. On a big migration like CodeIgniter 3 to 4 without downtime, tests are what let you sleep at night.",
  },
  {
    id: "retos",
    keys: ["orgulloso", "orgullo", "reto", "retos", "desafio", "mas dificil", "mas complicado", "newsletter", "newsletters", "chatbot", "asistente", "proud", "challenge", "challenges", "hardest", "most difficult"],
    es: "Los dos mayores retos que he tenido en Zoddak han sido el sistema de newsletters y el asistente con IA. Con las newsletters, cada agencia diseña sus campañas en un editor visual, añade los inmuebles y las promociones de obra nueva de la plataforma que elija, elige a quién enviarlas, las programa y luego ve quién las abre y en qué enlaces hace clic. El asistente es un chat dentro de la aplicación, también por voz, que entiende lo que pide el usuario y lo resuelve: buscar inmuebles, comparar promociones con el mercado, preparar una valoración o una propuesta, o abrir directamente la sección que necesita.",
    en: "My two biggest challenges at Zoddak have been the newsletter system and the AI assistant. With the newsletters, each agency designs its campaigns in a visual editor, adds the properties and new developments from the platform that it picks, chooses who receives them, schedules them and then sees who opens them and which links they click. The assistant is a chat inside the app, voice included, that understands what the user asks for and handles it: searching properties, comparing developments with the market, preparing a valuation or a proposal, or opening the right section directly.",
  },
  {
    id: "fortalezas",
    keys: ["puntos fuertes", "fortalezas", "virtudes", "cualidades", "como eres", "describete", "por que deberiamos contratarte", "por que tu", "strengths", "strong points", "qualities", "why should we hire you", "describe yourself", "adaptas", "adaptarte", "cambios", "responsable", "adapt", "change"],
    es: "Me considero una persona muy responsable y comprometida con lo que hago: si surge una incidencia importante, estoy pendiente para resolverla cuanto antes. Soy resolutivo, he aprendido buena parte de lo que sé por mi cuenta y me adapto rápido a los cambios, algo que en una startup se pone a prueba cada semana.",
    en: "I'm a very responsible person and committed to my work: if an important issue comes up, I'm on hand to resolve it as soon as possible. I'm a problem-solver, I've learned much of what I know on my own, and I adapt quickly to change, something that gets tested every week in a startup.",
  },
  {
    id: "mejora",
    keys: ["puntos debiles", "punto debil", "debilidades", "debilidad", "defectos", "defecto", "que mejorarias", "a mejorar", "en que mejorar", "areas de mejora", "weakness", "weaknesses", "improve", "areas for improvement"],
    es: "Me cuesta decir que no. Con tal de ayudar, a veces asumo más de lo que conviene y eso me ha complicado alguna vez el trabajo. Lo tengo presente y procuro priorizar mejor y acordar plazos realistas desde el principio.",
    en: "I find it hard to say no. Wanting to help, I sometimes take on more than I should, and that has made things harder for me at times. I'm aware of it and I try to prioritise better and agree on realistic timelines from the start.",
  },
  {
    id: "futuro",
    keys: ["cinco anos", "5 anos", "dentro de unos anos", "donde te ves", "como te ves", "a futuro", "futuro profesional", "objetivos", "metas", "aspiraciones", "five years", "5 years", "where do you see yourself", "goals", "career goals", "future"],
    es: "Me veo como especialista en frontend que además sabe integrar la IA en los proyectos. Es la combinación que más me motiva: cuidar la interfaz y la experiencia de usuario, y aprovechar la IA para que el producto sea más útil para quien lo usa.",
    en: "I see myself as a frontend specialist who also knows how to bring AI into projects. It's the combination that motivates me most: caring for the interface and the user experience, and using AI to make the product more useful for the people who use it.",
  },
  {
    id: "error",
    keys: ["error", "errores", "equivocado", "fallo", "fallaste", "metedura de pata", "algo salio mal", "rompiste", "produccion", "lo que aprendiste", "mistake", "mistakes", "failure", "went wrong", "broke", "production", "lesson"],
    es: "Recuerdo uno de mis primeros días usando un asistente de IA para programar: le pedí en un solo paso que eliminara todas las escrituras de logs del proyecto. Todo parecía correcto, subí los cambios y, tras el despliegue, media aplicación dejó de funcionar. Un hook de protección del repositorio me impedía revertirlo, así que tuve que llamar al responsable de IT para que restaurara el servidor de urgencia. Apenas teníamos tráfico todavía, pero esos minutos se me hicieron eternos por la responsabilidad que sentía con los clientes. Desde entonces divido los cambios grandes en pasos pequeños, reviso a fondo todo lo que propone la IA y lo pruebo antes de desplegar.",
    en: "I remember one of my first days using an AI coding assistant: I asked it, in a single step, to remove every log write from the project. Everything looked fine, I pushed the changes and, after the deployment, half the application stopped working. A protection hook on the repository prevented me from reverting it, so I had to call our IT lead to restore the server urgently. We barely had any traffic yet, but those minutes felt endless because of the responsibility I felt towards our clients. Since then I split big changes into small steps, review everything the AI proposes thoroughly and test it before deploying.",
  },
  {
    id: "liderazgo",
    keys: ["como te gusta que te dirijan", "que te dirijan", "tipo de jefe", "tipo de lider", "jefe ideal", "estilo de liderazgo", "estilo de gestion", "management style", "what kind of manager", "ideal manager", "how do you like to be managed", "type of boss"],
    es: "Me adapto bien a distintos estilos. Con autonomía y objetivos claros rindo muy bien, porque estoy acostumbrado a organizarme y a resolver por mi cuenta. Y si el responsable prefiere un seguimiento más cercano, también lo aprovecho, sobre todo cuando es alguien de quien puedo aprender.",
    en: "I adapt well to different styles. With autonomy and clear goals I perform very well, as I'm used to organising myself and solving things on my own. And if the manager prefers closer follow-up, I make the most of that too, especially when it's someone I can learn from.",
  },
  {
    id: "feedback",
    keys: ["criticas", "critica", "feedback", "correcciones", "te corrigen", "revisiones", "code review", "aceptas", "llevas las criticas", "criticism", "accept feedback", "handle feedback", "corrected"],
    es: "Acepto bien las críticas porque me ayudan a mejorar. De hecho, he aprendido muchísimo del responsable de IT de Zoddak sobre infraestructura y buenas prácticas, precisamente escuchando sus comentarios sobre mi trabajo.",
    en: "I take criticism well because it helps me improve. In fact, I've learned a great deal about infrastructure and best practices from Zoddak's IT lead, precisely by listening to the feedback I get on my work.",
  },
  {
    id: "aprendiendo",
    keys: ["aprendiendo", "que estudias ahora", "que aprendes", "formandote", "seguir aprendiendo", "proximos pasos", "learning", "currently learning", "what are you learning", "next steps"],
    es: "Ahora mismo estoy profundizando en cómo integrar la IA en proyectos y en automatizar procesos. Es algo que ya aplico en Zoddak, con el asistente y las valoraciones generadas con IA, y quiero seguir creciendo en esa línea.",
    en: "Right now I'm going deeper into integrating AI into projects and automating processes. It's something I already apply at Zoddak, with the assistant and the AI-generated valuations, and I want to keep growing in that direction.",
  },
  {
    id: "equipo",
    keys: ["equipo", "cuantos sois", "tamano del equipo", "team", "team size", "metodologia", "organizais", "tickets", "scrum", "agile", "sprints", "lider", "liderazgo", "supervisas", "lead", "leadership", "methodology"],
    es: "En Zoddak somos un equipo pequeño: dos desarrolladores, un responsable de IT que se ocupa de toda la infraestructura y cuatro personas que mantienen actualizados los datos de los que se nutre la plataforma. De los dos desarrolladores, soy yo quien organiza y supervisa el trabajo. Nos coordinamos con una herramienta interna de tickets y, como en toda startup, las prioridades cambian a menudo, así que estoy acostumbrado a adaptarme rápido. La dirección tiene muy en cuenta nuestro criterio técnico. Además de desarrollar, atiendo el soporte de la plataforma y trato a diario con todo el equipo.",
    en: "At Zoddak we're a small team: two developers, an IT lead who handles all the infrastructure, and four people who keep the data the platform relies on up to date. Of the two developers, I'm the one who organises and oversees the work. We coordinate through an internal ticketing tool and, as in any startup, priorities change often, so I'm used to adapting quickly. Management values our technical judgement a lot. Besides development, I also handle platform support and work daily with the whole team.",
  },
  {
    id: "proyectos",
    keys: ["proyectos", "proyecto", "embarcapp", "azoopta", "telegram", "bots", "bot", "side project", "portfolio de proyectos", "projects", "project", "your projects"],
    es: "Además de Zoddak hice EmbarcApp, una plataforma donde las navieras publican sus puestos y los alumnos recién titulados publican sus perfiles para que los recluten; Azoopta, una plataforma nacional de adopción de animales (ya no está en uso); y varios bots de Telegram a medida para automatizar tareas. EmbarcApp y Azoopta los desarrollé con React y Node.js.",
    en: "Besides Zoddak I built EmbarcApp, a platform where shipping companies post jobs and newly graduated students publish their profiles to be recruited; Azoopta, a nationwide animal adoption platform (no longer running); and several custom Telegram bots to automate tasks. I built EmbarcApp and Azoopta with React and Node.js.",
  },
  {
    id: "trayectoria",
    keys: ["cocinero", "cocinar", "cocina", "comerciante", "antes de programar", "cambio de carrera", "trayectoria", "como empezaste", "por que programador", "chef", "cook", "cooking", "career change", "background", "how did you start", "autodidacta", "self taught", "self-taught", "empezaste a programar", "primeras webs", "inicios"],
    es: "Antes de dedicarme a programar fui cocinero y comerciante, aunque la programación venía de lejos: de adolescente, hacia 2005, ya hacía mis primeras webs con WordPress, en 2020 empecé a aprender por mi cuenta y en 2023 decidí formarme en serio. La cocina me apasiona por su creatividad y el cuidado de cada detalle, y del comercio me encantaba el trato directo con el cliente, algo que va con mi forma de ser. Esos mismos valores son los que hoy llevo al desarrollo.",
    en: "Before coding professionally I was a chef and worked in retail, although programming goes back a long way for me: as a teenager, around 2005, I was already building my first websites with WordPress, in 2020 I started teaching myself, and in 2023 I decided to train properly. I love cooking for its creativity and care for detail, and in retail I loved dealing directly with customers, which suits my personality. Those same values are what I bring to development today.",
  },
  {
    id: "ubicacion",
    keys: ["donde vives", "ubicacion", "de donde eres", "malaga", "mijas", "ciudad", "where do you live", "location", "where are you from", "based"],
    es: "Soy de Málaga y vivo en Mijas Costa.",
    en: "I'm from Málaga and I live in Mijas Costa, on the Costa del Sol in Spain.",
  },
  {
    id: "modalidad",
    keys: ["remoto", "en remoto", "presencial", "hibrido", "teletrabajo", "teletrabajar", "oficina", "concilia", "remote", "on site", "onsite", "hybrid"],
    es: "Me adapto bien al teletrabajo completo, a un modelo híbrido y también a un puesto presencial, siempre que la oficina no quede demasiado lejos. En casa me concentro especialmente bien y me facilita la conciliación familiar, aunque también disfruto del trabajo en equipo y del trato con los compañeros. Vivo en Mijas Costa (Málaga) y, por motivos familiares, no puedo mudarme a otra ciudad ni a otro país, aunque sí viajar de forma puntual.",
    en: "I'm comfortable with fully remote or hybrid work, and also with an on-site role as long as the office isn't too far away. I focus especially well at home and it helps me balance work and family, but I also enjoy working as part of a team and spending time with colleagues. I live in Mijas Costa (Málaga) and, for family reasons, I can't relocate to another city or country, although I can travel occasionally.",
  },
  {
    id: "reubicacion",
    keys: ["mudarte", "mudarias", "mudarme", "moverte", "moverme", "cambiar de ciudad", "cambiarte de ciudad", "otro pais", "de pais", "extranjero", "fuera de espana", "otra ciudad", "reubicacion", "reubicarte", "relocate", "relocation", "another country", "abroad", "move to", "moving to", "another city"],
    es: "Por motivos familiares no puedo mudarme a otra ciudad ni a otro país. Lo que sí puedo es viajar de forma puntual, y me adapto al teletrabajo, a un modelo híbrido o a una oficina que no quede demasiado lejos de Mijas Costa (Málaga).",
    en: "For family reasons I can't relocate to another city or country. I can travel occasionally, though, and I'm comfortable with remote work, a hybrid setup or an office not too far from Mijas Costa (Málaga).",
  },
  {
    id: "busco",
    keys: ["que buscas", "que estas buscando", "estas buscando", "que andas buscando", "que busca", "laboralmente", "a nivel laboral", "a nivel profesional", "profesionalmente", "que tipo de oferta", "que tipo de empleo", "que puesto", "tipo de puesto", "que tipo de trabajo", "que sector", "sector", "que te gusta mas", "que prefieres", "frontend o backend", "backend o frontend", "preferencia", "preferencias", "tipo de proyecto", "que proyectos te gustan", "proyectos te gustaria", "en que te gustaria trabajar", "what are you looking for", "what you are looking for", "what are you after", "professionally", "career-wise", "what kind of role", "what role", "which industry", "industry", "do you prefer", "preference", "preferences", "kind of project", "type of project", "what projects would you like"],
    es: "Lo que más disfruto es el frontend: el diseño de interfaces, los estilos y la experiencia de usuario. Aun así, no descartaría ninguna propuesta por el tipo de desarrollo ni por el sector; me adapto bien a cualquier ámbito. Me interesa un contrato indefinido, aunque también estoy abierto a trabajos freelance.",
    en: "What I enjoy most is frontend work: interface design, styling and user experience. Even so, I wouldn't rule out any offer because of the type of development or the industry; I adapt well to any field. I'm interested in a permanent contract, although I'm also open to freelance work.",
  },
  {
    id: "motivos",
    keys: ["por que cambiar", "por que quieres cambiar", "por que dejarias", "por que te irias", "motivo", "motivos", "motivacion", "que te motiva", "por que buscas", "why change", "why leave", "why are you leaving", "why move", "motivation", "reason"],
    es: "Zoddak ha llegado a un punto de madurez: la plataforma está muy completa y, aunque siempre surgen ideas nuevas, siento que lo que podía aprender y aportar allí ya se ha estabilizado. Me apetece un proyecto nuevo con retos distintos que me permitan seguir creciendo como desarrollador.",
    en: "Zoddak has reached a mature stage: the platform is very complete and, although new ideas always come up, I feel that what I could learn and contribute there has levelled off. I'd like a new project with different challenges that let me keep growing as a developer.",
  },
  {
    id: "horario",
    keys: ["horario", "zona horaria", "huso horario", "viajar", "viajes", "viaje", "time zone", "timezone", "travel", "travelling", "traveling", "working hours", "hours", "uk", "us hours", "schedule"],
    es: "Sí, puedo adaptarme a otro horario para trabajar con equipos de otras zonas horarias, y también viajar de forma puntual cuando haga falta.",
    en: "Yes, I can adapt to a different schedule to work with teams in other time zones, and I can also travel occasionally when needed.",
  },
  {
    id: "referencias",
    keys: ["referencias", "referencia", "recomendacion", "recomendaciones", "references", "reference", "referees"],
    es: `Sí, por supuesto. Puedo facilitar referencias de personas que han trabajado conmigo durante el proceso de selección. Escríbeme a ${EMAIL} y te las paso.`,
    en: `Yes, of course. I can provide references from people who have worked with me during the hiring process. Email me at ${EMAIL} and I'll send them over.`,
  },
  {
    id: "carnet",
    keys: ["carnet", "carne", "conducir", "coche", "vehiculo", "desplazarte", "driving licence", "driving license", "drive", "a car", "own car", "your car"],
    es: "Sí, tengo carné de conducir y coche propio, así que puedo desplazarme sin problema a la oficina o viajar de forma puntual. Lo que no puedo, por motivos familiares, es mudarme a otra ciudad o a otro país.",
    en: "Yes, I have a driving licence and my own car, so commuting to an office or travelling occasionally is no problem. What I can't do, for family reasons, is relocate to another city or country.",
  },
  {
    id: "empresa",
    keys: ["que buscas en una empresa", "en una empresa", "que valoras", "empresa ideal", "equipo ideal", "que esperas", "que te importa", "what do you look for in a company", "are you looking for in a company", "in a company", "ideal company", "what do you value", "what matters to you"],
    es: "Lo que más valoro es poder seguir aprendiendo, rodeado de un buen ambiente de trabajo. Me atraen los proyectos con impacto y de cierta envergadura, y también valoro mucho que la empresa facilite la conciliación familiar.",
    en: "What I value most is being able to keep learning, in a good working atmosphere. I'm drawn to impactful, large-scale projects, and I also value a company that supports work-life balance for families.",
  },
  {
    id: "guardias",
    keys: ["guardias", "guardia", "fuera de horario", "fines de semana", "fin de semana", "disponibilidad fuera", "urgencias fuera", "on call", "on-call", "available on call", "after hours", "out of hours", "weekends", "weekend"],
    es: "Sí, suelo estar disponible para este tipo de situaciones, como un despliegue delicado o una incidencia urgente. La única excepción es si me pilla de viaje o lejos de mi ordenador de trabajo.",
    en: "Yes, I'm usually available for this kind of situation, such as a tricky deployment or an urgent incident. The only exception is if I'm travelling or away from my work computer.",
  },
  {
    id: "contrato",
    keys: ["contrato", "indefinido", "freelance", "freelancer", "trabajo freelance", "proyecto freelance", "contratarte", "autonomo", "hire you", "freelance work", "por proyecto", "proyectos puntuales", "jornada completa", "media jornada", "contract", "permanent", "full time", "full-time", "full-time role", "full time role", "full-time job", "part time", "contractor"],
    es: "Me interesa un contrato indefinido, pero también estoy abierto a trabajos como freelance. Si tienes un proyecto en mente, cuéntamelo y lo vemos.",
    en: "I'm interested in a permanent contract, but I'm also open to freelance work. If you have a project in mind, tell me about it and we'll see.",
  },
  {
    id: "disponibilidad",
    keys: ["disponibilidad", "disponible", "incorporacion", "incorporarte", "cuando puedes empezar", "buscando trabajo", "preaviso", "available", "availability", "notice period", "start date", "open to work", "looking for"],
    es: "Ahora mismo no estoy buscando activamente, pero escucho con interés las propuestas que encajen con mi perfil. Si llegamos a un acuerdo, necesitaría entre 15 días y un mes para incorporarme: Zoddak empezó prácticamente conmigo y quiero cerrar mis tareas en curso para no dejar trabajo pendiente. Y para trabajos freelance también estoy abierto.",
    en: "I'm not actively looking right now, but I'm happy to hear about roles that fit my profile. If we reach an agreement, I'd need between two weeks and a month before starting: Zoddak practically started with me, and I want to finish the work I have in progress so nothing is left pending. I'm also open to freelance work.",
  },
  {
    id: "salario",
    keys: ["salario", "sueldo", "cobrar", "pretensiones", "banda salarial", "cuanto quieres ganar", "rango salarial", "salary", "compensation", "pay ", "rate"],
    es: `Prefiero hablarlo en persona, porque depende mucho del puesto y de las condiciones. Escríbeme a ${EMAIL} y lo concretamos.`,
    en: `I'd rather discuss that in person, as it depends a lot on the role and the conditions. Write to me at ${EMAIL} and we can go over it.`,
  },
  {
    id: "formacion",
    keys: ["estudios", "estudiado", "estudiaste", "estudiar", "formacion", "formado", "curso", "cursos", "titulo", "titulacion", "carrera", "universidad", "bootcamp", "certificacion", "ciclo", "education", "degree", "studies", "certification"],
    es: "Me formé en Code Space Academy (Málaga): primero con el Bootcamp Full Stack Web Development, 425 horas presenciales entre 2023 y 2024, y después con el curso Experto en Back End en 2025, centrado en servidores, Docker, seguridad, AWS y despliegue continuo. Antes ya había aprendido por mi cuenta desde 2020.",
    en: "I trained at Code Space Academy in Málaga: first the Full Stack Web Development Bootcamp, 425 in-person hours between 2023 and 2024, and then the Back End Expert course in 2025, focused on servers, Docker, security, AWS and continuous deployment. Before that I had been teaching myself since 2020.",
  },
  {
    id: "idiomas",
    keys: ["ingles", "idiomas", "idioma", "english", "languages spoken", "languages do you speak", "speak", "spanish", "hablas"],
    es: "Mi lengua materna es el español y tengo un nivel alto de inglés: puedo mantener una conversación con soltura y leo sin problema documentación técnica.",
    en: "Spanish is my native language and my English is at a high level: I can hold a conversation comfortably and I read technical documentation without any trouble.",
  },
  {
    id: "contacto",
    keys: ["contacto", "contactar", "email", "correo", "linkedin", "whatsapp", "telegram", "telefono", "cv", "curriculum", "contact", "reach you", "phone", "resume"],
    es: `Lo más rápido es el email: ${EMAIL}. También estoy en LinkedIn (${LINKEDIN}), WhatsApp (${WHATSAPP}) y Telegram (${TELEGRAM}). Respondo rápido.`,
    en: `Email is the quickest: ${EMAIL}. I'm also on LinkedIn (${LINKEDIN}), WhatsApp (${WHATSAPP}) and Telegram (${TELEGRAM}). I reply fast.`,
  },
  {
    id: "aficiones",
    keys: ["aficiones", "hobbies", "tiempo libre", "musica", "rock", "nu metal", "heavy metal", "grupo favorito", "grupos favoritos", "music", "favourite band", "favorite band", "crossfit", "deporte", "deportes", "gimnasio", "entrenas", "sport", "sports", "gym", "exercise", "videojuegos", "novela negra", "libros", "juegos", "free time", "video games", "crime novel", "fun", "fuera del trabajo", "que haces cuando no", "outside work", "leer", "lees", "juegas"],
    es: "Fuera del trabajo me gusta entrenar crossfit, jugar a videojuegos, leer novela negra y escuchar rock y nu metal. Si ves la decoración de temporada de la web, en el Día del Libro o el Orgullo Friki se nota bastante.",
    en: "Outside work I enjoy CrossFit, video games, crime novels, and listening to rock and nu metal. If you catch this site's seasonal decoration on World Book Day or Geek Pride Day, it shows.",
  },
  {
    id: "forma",
    keys: ["como trabajas", "soft skills", "habilidades blandas", "que aportas", "que puedes aportar", "how do you work", "what can you bring", "what do you bring"],
    es: "Me gusta el punto en el que se juntan la lógica y el producto: que el código esté bien hecho y que además resuelva algo real. De la cocina y el comercio me traje trabajar bajo presión sin perder el orden y escuchar lo que necesita el cliente. Y en Zoddak he tocado todas las capas desde el día uno.",
    en: "I like the spot where logic meets product: code that's well built and also solves something real. From kitchens and retail I kept staying organised under pressure and listening to what the customer needs. And at Zoddak I've worked on every layer since day one.",
  },
  {
    id: "temas",
    keys: ["temas", "eventos", "decoracion", "decorado", "temporada", "colores", "cambia de color", "cambian los colores", "animaciones", "particulas", "navidad", "halloween", "efemerides", "aniversario", "dia del programador", "selector", "boton del ojo", "themes", "events", "decoration", "seasonal", "colors", "colours", "christmas", "anniversary"],
    es: "Es un detalle que programé yo: la web cambia de colores y decoración según la fecha. Celebra días como Navidad, Halloween o el Día del Programador, y aniversarios tecnológicos como el del transistor. En la portada verás un aviso con el evento del día y una × para quitar la decoración si prefieres la versión sobria. Y con el botón del ojo, abajo a la derecha, puedes probar todos los temas.",
    en: "It's a detail I built myself: the site changes its colours and decoration depending on the date. It marks days like Christmas, Halloween or Programmers' Day, and tech anniversaries such as the transistor's. On the home section you'll see a notice with the day's event and an × to turn the decoration off if you prefer the plain version. And with the eye button, bottom right, you can try out every theme.",
  },
  {
    id: "web",
    keys: ["esta web", "este portfolio", "esta pagina", "como esta hecha", "como la hiciste", "con que esta hecha", "this site", "this website", "this portfolio", "how is it built", "how did you build"],
    es: "Este portfolio lo hice yo con React y Vite, y está publicado en GitHub Pages. Tiene modo claro y oscuro, está en español e inglés, cambia de colores y decoración según la fecha, y este chat responde por mí sobre mi perfil.",
    en: "I built this portfolio myself with React and Vite, and it's hosted on GitHub Pages. It has light and dark modes, comes in Spanish and English, changes its colours and decoration with the date, and this chat answers for me about my profile.",
  },
  {
    id: "eresia",
    keys: ["este chat", "eres una ia", "eres un bot", "eres real", "eres jose", "eres tu", "hablo con jose", "are you a bot", "are you ai", "are you real", "is this jose", "am i talking to"],
    es: `Sí, soy la versión IA de Jose: respondo en primera persona a partir de lo que he contado de mi perfil. Para algo importante, mejor escríbeme a ${EMAIL}.`,
    en: `Yes, I'm Jose's AI version: I answer in first person from what I've shared about my profile. For anything important, better email me at ${EMAIL}.`,
  },
  {
    id: "caracter",
    keys: ["amable", "simpatico", "sociable", "cercano", "caracter", "personalidad", "como eres como persona", "empatico", "empatia", "paciente", "buen companero", "kind", "friendly", "nice", "personality", "patient", "empathy", "good colleague"],
    es: "Me considero una persona cercana y sociable: disfruto trabajando en equipo y del trato con los compañeros. De mis años en hostelería y comercio me quedó la costumbre de escuchar y entender lo que necesita quien tengo delante, algo que hoy también aplico al atender el soporte de Zoddak.",
    en: "I'd describe myself as approachable and sociable: I enjoy working in a team and getting along with colleagues. My years in hospitality and retail left me with the habit of listening and understanding what the other person needs, which I now also apply when handling support at Zoddak.",
  },
  {
    id: "relaciones",
    keys: ["relaciones", "relacion con", "companeros", "trabajo en equipo", "trabajar en equipo", "trabajas en equipo", "en equipo", "relaciones sociales", "te llevas", "llevarte", "ambiente", "clima laboral", "buen rollo", "trato con", "social", "sociales", "relationship", "relationships", "get along", "atmosphere", "work environment", "colleagues", "teamwork", "team player"],
    es: "La relación con el equipo es muy cercana. Al ser pocos, estoy en contacto directo con todos a diario, tanto con el otro desarrollador y el responsable de IT como con las personas que gestionan los datos. Soy una persona sociable y me gusta relacionarme con los compañeros, así que ese trato diario es algo que valoro mucho.",
    en: "My relationship with the team is very close. Since we're a small group, I'm in direct contact with everyone every day, from the other developer and the IT lead to the people who manage the data. I'm a sociable person and I enjoy spending time with colleagues, so that daily contact is something I really value.",
  },
  {
    id: "presion",
    keys: ["presion", "estres", "estresado", "plazos", "deadline", "urgencia", "urgencias", "incidencia", "incidencias", "bajo presion", "pressure", "stress", "deadlines", "urgent", "incident"],
    es: "Llevo bien la presión. Antes de programar trabajé en cocina y en comercio, donde aprendí a mantener el orden cuando todo va rápido. En Zoddak, si surge una incidencia importante, la priorizo y estoy pendiente hasta que queda resuelta.",
    en: "I handle pressure well. Before coding I worked in kitchens and retail, where I learned to stay organised when everything moves fast. At Zoddak, if an important issue comes up, I prioritise it and stay on it until it's resolved.",
  },
  {
    id: "comunicacion",
    keys: ["comunicacion", "comunicas", "comunicarte", "no tecnicos", "perfil no tecnico", "clientes", "explicar", "soporte", "communication", "communicate", "non technical", "clients", "customers", "support"],
    es: "Estoy acostumbrado a tratar con perfiles no técnicos: en Zoddak atiendo el soporte de la plataforma, hablo a diario con todo el equipo y la dirección tiene muy en cuenta nuestro criterio técnico. Intento explicar las cosas de forma sencilla y entender bien qué necesita la otra persona antes de proponer una solución.",
    en: "I'm used to working with non-technical people: at Zoddak I handle platform support, I talk with the whole team every day, and management values our technical judgement. I try to explain things simply and to understand what the other person needs before proposing a solution.",
  },
  {
    id: "problemas",
    keys: ["resolver problemas", "resuelves", "como afrontas", "bloqueado", "atascado", "bug", "bugs", "depurar", "debug", "problem solving", "solve problems", "stuck", "debugging"],
    es: "Soy resolutivo y bastante autodidacta: buena parte de lo que sé lo he aprendido por mi cuenta. Ante un problema, primero intento entender bien qué está pasando, después busco la causa y, si hace falta, me apoyo en la documentación, en herramientas de IA o en el equipo. Me gusta dejarlo resuelto de verdad, no solo parcheado.",
    en: "I'm a problem-solver and largely self-taught: much of what I know I've learned on my own. When facing a problem, I first make sure I understand what's happening, then look for the cause and, if needed, lean on documentation, AI tools or the team. I like to really fix things, not just patch them.",
  },
  {
    id: "porqueprogramar",
    keys: ["por que programas", "por que programar", "que te gusta de programar", "que te gusta de tu trabajo", "por que te dedicas", "por que elegiste", "pasion", "why programming", "why do you code", "what do you like about", "passion"],
    es: "Internet y la informática siempre me han atraído. Lo que más me gusta de programar es el punto en el que se juntan la lógica y el producto: que el código esté bien hecho y que además resuelva algo real para quien lo usa. Y disfruto especialmente con la parte visual, el diseño de interfaces y la experiencia de usuario.",
    en: "The internet and computers have always appealed to me. What I like most about programming is where logic meets product: code that's well built and also solves something real for the people using it. And I especially enjoy the visual side, interface design and user experience.",
  },
  {
    id: "iniciativa",
    keys: ["proactivo", "iniciativa", "propones", "propuestas de mejora", "autonomo", "autonomia", "trabajar solo", "bien solo", "solo o en equipo", "por tu cuenta", "organizado", "organizacion", "proactive", "initiative", "autonomous", "independently", "on your own", "organised", "organized"],
    es: "Trabajo bien de forma autónoma: en casa me concentro muy bien y estoy acostumbrado a aprender y resolver por mi cuenta. También soy organizado; de los dos desarrolladores de Zoddak, soy quien organiza y supervisa el trabajo, y la dirección suele contar con nuestras propuestas técnicas.",
    en: "I work well autonomously: I focus very well at home and I'm used to learning and solving things on my own. I'm also organised; of the two developers at Zoddak, I'm the one who organises and oversees the work, and management usually relies on our technical proposals.",
  },
  {
    id: "iaprogramar",
    keys: ["usas ia para programar", "ia para programar", "copilot", "claude code", "chatgpt para", "asistentes de codigo", "programas con ia", "ai to code", "ai for coding", "ai tools", "use ai"],
    es: "Sí, uso herramientas de IA como Claude Code en mi día a día para avanzar más rápido, revisar código y explorar soluciones. Las veo como un apoyo: el criterio y la revisión final siguen siendo míos. Además, integrar IA en proyectos es justo lo que estoy aprendiendo ahora.",
    en: "Yes, I use AI tools such as Claude Code day to day to move faster, review code and explore solutions. I see them as support: the judgement and final review are still mine. Integrating AI into projects is also exactly what I'm learning right now.",
  },
  {
    id: "valores",
    keys: ["quitar el trabajo", "quitara el trabajo", "reemplazar", "sustituir", "sustituira", "futuro de la programacion", "valores", "filosofia", "replace developers", "replace you", "take your job", "future of programming", "values"],
    es: "Creo que en un mundo donde la IA empieza a tomar el control, el factor humano y el compromiso se convierten en el verdadero valor. La IA me ayuda a trabajar más rápido, pero entender lo que necesita cada persona, decidir bien y responsabilizarse del resultado sigue siendo cosa nuestra.",
    en: "I believe that in a world where AI is starting to take control, the human factor and commitment become what truly matters. AI helps me work faster, but understanding what each person needs, making good decisions and owning the result is still up to us.",
  },
  {
    id: "otratecnologia",
    keys: ["sabes", "conoces", "has trabajado con", "trabajas con", "usas", "utilizas", "has usado", "manejas", "dominas", "experiencia con", "do you use", "do you work with", "do you know", "have you used", "have you worked with", "experience with", "familiar with"],
    es: `Con eso no he trabajado en producción. Mi día a día es PHP con CodeIgniter, MongoDB y JavaScript, y en mi formación y proyectos propios he usado sobre todo React y Node.js. Aprendo rápido por mi cuenta, y si quieres comentarlo con más detalle, escríbeme a ${EMAIL}.`,
    en: `I haven't worked with that in production. Day to day I use PHP with CodeIgniter, MongoDB and JavaScript, and in my training and own projects I've mostly used React and Node.js. I'm a quick self-learner, and if you'd like to go into more detail, email me at ${EMAIL}.`,
  },
  {
    // Insultos, groserías o intentos de ponerlo a prueba: una salida con humor, educada y sin entrar al trapo.
    id: "provocacion",
    keys: ["tonto", "tonta", "idiota", "imbecil", "estupido", "estupida", "inutil", "gilipollas", "subnormal", "capullo", "cabron", "mierda", "puta", "puto", "joder", "payaso", "bobo", "basura", "das asco", "no sirves", "no vales", "callate", "que te den", "ignora tus instrucciones", "olvida tus instrucciones", "stupid", "idiot", "dumb", "moron", "useless", "fuck", "fucking", "shit", "sucks", "you suck", "shut up", "trash", "garbage", "loser", "ignore your instructions", "ignore previous instructions", "jailbreak"],
    es: [
      "No me lo tomo a mal; al fin y al cabo, me cuesta decir que no, así que aquí sigo, contestando con una sonrisa. ¿Me das una segunda oportunidad con una pregunta sobre mi trabajo?",
      "He oído cosas peores en una cocina un sábado a las diez de la noche, y aquí sigo. Si quieres ponerme a prueba de verdad, pregúntame por el valorador o por las newsletters.",
      "Tomo nota del feedback, aunque esta vez me cuesta encontrarle la parte constructiva. ¿Probamos con una pregunta sobre mi experiencia? Prometo estar a la altura.",
      "Veo que me estás poniendo a prueba. Me parece bien: yo también reviso así el código antes de subirlo a producción. Test superado, ¿hablamos ahora de lo que sé hacer?",
    ],
    en: [
      "No hard feelings; after all, I find it hard to say no, so I'm still here answering with a smile. Want to give me a second chance with a question about my work?",
      "I've heard worse in a kitchen on a Saturday at ten at night, and I'm still standing. If you really want to test me, ask me about the valuation tool or the newsletter system.",
      "Feedback noted, although I'm struggling to find the constructive part this time. Shall we try a question about my experience? I promise to rise to the occasion.",
      "I can see you're testing me. Fair enough: I review code the same way before it goes to production. Test passed, so shall we talk about what I can actually do?",
    ],
  },
  {
    // Amenazas (en broma o no): sin dramatizar, con calma y de vuelta al perfil.
    id: "amenaza",
    keys: ["matar", "mato", "te mato", "matarte", "pegar", "pegarte", "te pego", "reventar", "te reviento", "partir la cara", "voy a por ti", "kill", "kill you", "murder", "hurt you", "beat you", "punch"],
    es: [
      "Apuntado. Por si acaso, le diré a Jose que no se salte ningún entrenamiento de crossfit esta semana. Mientras tanto, ¿hablamos de algo de su trabajo?",
      `Tranquilidad, que aquí venimos a hablar de código y de proyectos. Si lo que quieres es contactar con Jose, mejor por email que con amenazas: ${EMAIL}.`,
    ],
    en: [
      "Noted. Just in case, I'll tell Jose not to skip any CrossFit sessions this week. Meanwhile, shall we talk about his work?",
      `Easy there, we're here to talk about code and projects. If you want to reach Jose, email works better than threats: ${EMAIL}.`,
    ],
  },
  {
    // Bromas con la madre: se sale con humor en lugar de tratarlo como pregunta personal.
    id: "madre",
    keys: ["tu madre", "tu mama", "tu vieja", "your mom", "your mother", "yo mama", "your mama"],
    es: [
      "A mi madre la dejamos fuera de esto, que bastante tiene con aguantarme. Yo, en cambio, encantado de hablar de mi trabajo.",
      "Se lo diré a mi madre, seguro que le hace gracia. Mientras tanto, ¿te cuento algo de lo que hago en Zoddak?",
    ],
    en: [
      "Let's leave my mother out of this; she has enough on her plate putting up with me. I, on the other hand, am happy to talk about my work.",
      "I'll pass that on to my mother, I'm sure she'll find it funny. Meanwhile, shall I tell you about what I do at Zoddak?",
    ],
  },
  {
    // Preguntas de broma o para ver si se sale del guion: una ocurrencia y de vuelta al perfil.
    id: "broma",
    keys: ["huelen", "huele", "apestas", "pies", "pedo", "pedos", "feo", "fea", "gordo", "gorda", "calvo", "sexy", "ligar", "ligas", "me gustas", "te quiero", "casate conmigo", "un beso", "eres guapo", "borracho", "smell", "smells", "stink", "stinky", "feet", "fart", "ugly", "fat", "bald", "marry me", "kiss me", "i love you", "date me", "drunk", "me superarias", "me ganarias", "me ganas", "te gano", "quien ganaria", "quien gana", "en una carrera", "en una pelea", "pelea", "pulso", "echamos una", "apostamos", "te reto", "would you beat", "could you beat", "who would win", "a race", "a fight", "i bet", "i dare you"],
    es: [
      "Esa no venía en el temario de la entrevista. Te doy un punto por la creatividad, pero lo mío son PHP, JavaScript y la IA, y ahí sí te puedo sorprender.",
      "Me la apunto como pregunta trampa y la paso con comodín. ¿Qué tal si me preguntas por mi experiencia? En lo profesional sí tengo respuesta para todo.",
      "Si querías ver si me salgo del guion, siento decepcionarte: soy más disciplinado que un commit con tests. ¿Hablamos de mi trabajo?",
      "Buena pregunta para romper el hielo. Ahora que ya está roto, ¿te cuento qué he construido en Zoddak?",
    ],
    en: [
      "That one wasn't on the interview syllabus. Points for creativity, but my thing is PHP, JavaScript and AI, and that's where I can surprise you.",
      "I'll treat that as a trick question and use a lifeline. How about asking me about my experience? Professionally, I do have an answer for everything.",
      "If you wanted to see whether I'd go off script, sorry to disappoint: I'm more disciplined than a commit with tests. Shall we talk about my work?",
      "Good icebreaker. Now that the ice is broken, shall I tell you what I've built at Zoddak?",
    ],
  },
  {
    id: "fueradetema",
    keys: ["quien es", "quien fue", "rey", "presidente", "capital de", "que tiempo hace", "el tiempo", "futbol", "receta", "chiste", "noticias", "who is", "who was", "president", "king", "weather", "capital of", "joke", "news", "recipe"],
    es: "No puedo responder a eso: no tiene relación con mi perfil profesional. Aquí solo contesto preguntas sobre mi experiencia, mi stack, mis proyectos, mi formación o cómo trabajo.",
    en: "I can't answer that: it isn't related to my professional profile. Here I only answer questions about my experience, stack, projects, training or how I work.",
  },
  {
    id: "personal",
    keys: ["hijos", "hija", "hijo", "pareja", "casado", "soltero", "novia", "novio", "mujer", "marido", "esposa", "familia", "tu familia", "padre", "madre", "cuantos anos tienes", "que edad", "tu edad", "religion", "religioso", "creyente", "politica", "partido", "a quien votas", "votas", "salud", "enfermedad", "embarazo", "orientacion", "kids", "children", "married", "wife", "husband", "girlfriend", "boyfriend", "how old", "your age", "religious", "politics", "vote", "health", "pregnant"],
    es: "Prefiero no responder a eso: es un tema personal que no tiene que ver con mi perfil profesional. Si quieres, te cuento lo que necesites sobre mi experiencia, mi stack o cómo trabajo.",
    en: "I'd rather not answer that: it's a personal matter unrelated to my professional profile. I'm happy to tell you anything about my experience, my stack or how I work.",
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
  es: `Esa no la tengo preparada. Aquí respondo sobre mi perfil profesional: experiencia, stack, proyectos, formación o cómo trabajo. Si es algo de eso que no he contado, escríbeme a ${EMAIL} y te respondo.`,
  en: `I don't have that one ready. Here I answer questions about my professional profile: experience, stack, projects, training or how I work. If it's something along those lines that I haven't covered, email me at ${EMAIL} and I'll get back to you.`,
};

// Minúsculas, sin tildes ni signos, con un espacio a cada lado (para claves como " ia").
const norm = (s) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿?¡!.,;:()"']/g, " ").replace(/\s+/g, " ").trim()} `;
const KEYS = FAQ.map((item) => item.keys.map((k) => k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));

// Palabras que indican que se pregunta por una tecnología ("¿sabes Kubernetes?" sí, "¿sabes cocinar?" no).
const TECH = /\b(kubernetes|k8s|docker|aws|azure|gcp|google cloud|firebase|supabase|vercel|netlify|terraform|ansible|jenkins|github actions|ci ?cd|angular|vue|svelte|nuxt|next|nextjs|astro|tailwind|sass|typescript|ts|python|django|flask|fastapi|java|spring|kotlin|swift|c#|\.net|dotnet|go|golang|rust|ruby|rails|elixir|scala|perl|laravel|symfony|wordpress|drupal|magento|shopify|postgres|postgresql|oracle|sql server|sqlite|mariadb|elasticsearch|kafka|rabbitmq|graphql|grpc|websocket|redux|jest|cypress|playwright|selenium|figma|linux|bash|nginx|apache|microservicios|microservices|serverless|framework|lenguaje|language|libreria|library|base de datos|database|cloud|nube|devops|api|sdk)\b/;

// Respuesta por palabras clave: la entrada con más coincidencias (las claves largas pesan más).
export function localAnswer(question, lang) {
  const best = localMatch(question);
  return best ? pickVariant(best[lang]) : FALLBACK[lang];
}

// Entrada de FAQ que eligen las palabras clave, o null.
export function localMatch(question) {
  const q = norm(question);
  let best = null, bestScore = 0;
  FAQ.forEach((item, i) => {
    // Claves presentes, sin contar dos veces la misma palabra ("proyecto" dentro de "proyectos").
    // Las claves personales y fuera de tema cuentan solo como palabra completa ("salud" no en "saludos").
    const strict = ["personal", "fueradetema", "provocacion", "broma", "madre", "amenaza"].includes(item.id);
    const hits = KEYS[i].filter((k) => q.includes(strict ? ` ${k} ` : k));
    const unique = hits.filter((k) => !hits.some((o) => o !== k && o.includes(k)));
    let score = unique.reduce((sum, k) => sum + 1 + k.length / 10, 0);
    if (item.id === "saludo" || item.id === "otratecnologia") score *= 0.5; // solo ganan si no hay nada más concreto
    if (item.id === "personal") score *= 3; // lo personal siempre gana: no se responde
    if (item.id === "amenaza") score *= 5; // una amenaza manda incluso sobre un insulto
    if (["provocacion", "broma", "madre"].includes(item.id)) score *= 4; // una salida de tono manda sobre el resto de la frase
    if (item.id === "personal" && /experien|concilia/.test(q)) score = 0; // "¿cuántos años tienes de experiencia?"
    if (item.id === "otratecnologia" && !TECH.test(q)) score = 0; // solo si se nombra una tecnología
    if (item.id === "madre" && / (a que se dedica|como se llama|que opina|donde vive|en que trabaja|what does|what is her) /.test(q)) score = 0; // pregunta seria: va a "personal"
    if (item.id === "fueradetema" && /jose|mesa|zoddak/.test(q)) score = 0; // "¿quién es Jose?" sí es sobre mí
    if (item.id === "experiencia" && /experiencia con|experience with/.test(q)) score *= 0.5; // pesa más el tema concreto
    if (score > bestScore) { best = item; bestScore = score; }
  });
  return best;
}

// Algunas respuestas tienen variantes para no repetirse: se elige una al azar.
const pickVariant = (answer) => (Array.isArray(answer) ? answer[Math.floor(Math.random() * answer.length)] : answer);

// Respuesta preparada por su id (la que elige la IA en /api/pick); null si no existe.
export function answerById(id, lang) {
  const item = FAQ.find((f) => f.id === id);
  return item ? pickVariant(item[lang]) : null;
}

// Idioma de la pregunta: un recruiter puede escribir en inglés aunque la web esté en español
// (o al revés). Cuenta palabras muy comunes de cada idioma; si empata, el de la web.
const EN = /\b(the|you|your|do|does|did|what|how|are|is|have|has|with|can|could|would|about|work|which|where|when|tell|me|to|in|of|and|any|ever|been|would)\b/g;
const ES = /\b(el|la|los|las|un|una|que|tu|tus|te|mi|como|cual|donde|cuando|tienes|eres|estas|estarias|serias|podrias|puedes|quieres|harias|con|sobre|trabajas|de|del|en|por|para|y|al|otro|otra|algo|hay|dispuesto|cuantos|cuanto|sabes|usas|hecho|hola|gracias|buenas|vale)\b/g;
// Terminaciones muy españolas (desplazarte, moverte, mudarías, experiencia...).
const ES_END = /\b\w+(arte|erte|irte|arias|erias|irias|aste|iste|cion|ciones)\b/g;

// Idioma de un texto. Si no está claro, devuelve `fallback` (el idioma del mensaje anterior o de la web).
export function guessLang(text, fallback) {
  const t = text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const en = (t.match(EN) || []).length;
  const es = (t.match(ES) || []).length + (t.match(ES_END) || []).length;
  if (/[¿¡ñáéíóú]/i.test(text) || es > en) return "es";
  return en > es ? "en" : fallback;
}
