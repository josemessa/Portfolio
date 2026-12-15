// Textos del portfolio en español e inglés.
// Para cambiar cualquier frase, edita aquí: los componentes solo leen de este archivo.

export const contact = {
  email: "josemesamarin@gmail.com",
  linkedin: "https://www.linkedin.com/in/jose-mesa",
  github: "https://github.com/josemessa",
  whatsapp: "https://wa.me/34664454043",
};

export const content = {
  es: {
    nav: {
      about: "Sobre mí",
      experience: "Experiencia",
      projects: "Proyectos",
      stack: "Stack",
      cta: "Escríbeme",
      theme: "Cambiar tema",
      lang: "Switch to English",
      menu: "Abrir menú",
    },
    hero: {
      hello: "Hola, soy Jose Mesa.",
      role: "Full stack developer.",
      sub: "Llevo casi tres años construyendo Zoddak, un SaaS para agencias inmobiliarias, con PHP, MongoDB, JavaScript e IA.",
      primary: "Ver experiencia",
      deco: { off: "Quitar la decoración de temporada", on: "Volver a poner la decoración de temporada" },
      photoAlt: "Jose Mesa sonriendo, de pie y con las manos en los bolsillos",
    },
    about: {
      title: "Sobre mí",
      p1: "Antes de escribir código fui cocinero y comerciante, aunque la programación me venía rondando desde hace mucho: de adolescente, hacia 2005, ya montaba mis primeras webs con WordPress. En 2020 empecé a aprender por mi cuenta y en 2023 di el paso de formarme en serio. Mi etapa anterior no la veo como un desvío: es justo lo que me ha convertido en el desarrollador que soy.",
      p2: "La cocina me apasiona por su creatividad y por el cuidado de cada detalle. Del comercio me encantaba el trato directo con el cliente, algo que encaja de lleno con mi forma de ser. Hoy llevo esos mismos valores al desarrollo: soluciones creativas, atención al detalle y la mirada siempre puesta en la persona que va a usar lo que construyo.",
      p3: "Soy de Málaga, vivo en Mijas Costa y, fuera del trabajo, me encontrarás entrenando crossfit, con un mando en las manos o enganchado a una novela negra.",
      file: {
        label: "Expediente nº 042",
        name: "Jose Mesa",
        rows: [
          ["Origen", "Málaga"],
          ["Paradero", "Mijas Costa"],
          ["Antecedentes", "Cocinero, comerciante"],
          ["Ocupación", "Full stack developer"],
          ["Debilidades", "Crossfit, videojuegos, novela negra"],
        ],
        stamp: "Caso abierto",
        note: "Visto por última vez saliendo del box de crossfit. Sospechoso de pasar noches enteras con un mando o con una novela negra entre las manos.",
      },
    },
    experience: {
      title: "Experiencia",
      role: "Full Stack Developer",
      company: "Zoddak",
      period: "2024 - Actualidad",
      summary:
        "Zoddak es una plataforma SaaS para agencias inmobiliarias de la Costa del Sol y la Costa Blanca. Estoy en el equipo desde el inicio del desarrollo de la plataforma y trabajo en todo el producto: backend, frontend, integraciones con terceros y datos.",
      stats: [
        { value: "Casi 3", label: "años en el producto, desde el día uno" },
        { value: "1.200+", label: "commits desde la migración a CI4" },
      ],
      visit: "Visitar zoddak.com",
      items: {
        ai: {
          title: "IA dentro del producto",
          body: "Informes y valoraciones de inmuebles generados con la API de OpenAI, y un chatbot avanzado que reúne las funciones más complejas de la plataforma y las pone al alcance de una simple conversación, también en móvil.",
        },
        migration: {
          title: "Migración a CodeIgniter 4",
          body: "Paso de la base heredada en CI3 a CI4 con una capa de compatibilidad, sin parar el servicio.",
        },
        crm: {
          title: "CRM y MLS",
          body: "Un CRM con contactos y leads asignables a cada agente, importación y exportación, documentos, historial de actividad y agenda con calendario y tablero de eventos. Y un MLS para que las agencias compartan inmuebles: incluye los MLS de asociaciones inmobiliarias, permisos de comercialización, control de visibilidad por agencia y búsquedas guardadas con sus coincidencias.",
        },
        portals: {
          title: "Portales inmobiliarios",
          body: "Publicación de inmuebles en portales mediante feeds y APIs, y captura automática de los leads que llegan por email desde Idealista, Fotocasa, Pisos.com, Habitaclia o Kyero, que entran directamente en el CRM. Además, un buscador que agrega anuncios de varias fuentes detectando duplicados.",
        },
        payments: {
          title: "Pagos y suscripciones",
          body: "Planes por mercado con Stripe y servicios adicionales (addons) que se contratan aparte, como las webs de agencia, el plugin de WordPress o los feeds, con periodos de prueba, renovaciones, avisos y promociones. Y una API de precios que alimenta la web pública.",
        },
        comms: {
          title: "Newsletters, email y PDF",
          body: "Un sistema de newsletters completo: editor visual de arrastrar y soltar con plantillas propias, inmuebles y promociones de la plataforma insertados con un buscador, listas segmentadas desde el CRM, envíos programados en segundo plano y estadísticas de aperturas y clics por destinatario. Además, emails transaccionales con Postmark y propuestas en PDF.",
        },
        sites: {
          title: "Webs para agencias",
          body: "Idea propia: webs personalizables para agencias pequeñas sin gran presupuesto, con home y blog, buscador de obra nueva y escaparate de su cartera, en el dominio de Zoddak o en el suyo. Para quien ya tiene web, un plugin de WordPress.",
          link: { href: "https://agency.zoddak.com/mre-agency/", label: "Ver un ejemplo" },
        },
        valuations: {
          title: "Valorador de inmuebles",
          body: "Localiza la vivienda por referencia catastral o dirección, delimita la zona en el mapa con un radio, un polígono o por barrios, y la compara con testigos de portales, del MLS y de obra nueva. Calcula el valor de mercado y la horquilla entre venta rápida y oferta alta, y genera un informe en PDF con la imagen de la agencia, mapas y varias plantillas.",
        },
        more: {
          title: "Y también",
          tags: ["API del Catastro", "Google Maps y Places", "Google Translate", "reCAPTCHA", "Geocodificación con OpenStreetMap", "Correo por IMAP", "PWA", "Mapas con Leaflet", "i18n español / inglés", "Tests con PHPUnit", "Plataforma de formación"],
        },
      },
    },
    projects: {
      title: "Otros proyectos",
      intro: "Además de Zoddak, he desarrollado estos proyectos.",
      items: [
        {
          key: "embarcapp",
          title: "EmbarcApp",
          body: "Plataforma que conecta navieras con alumnos recién titulados: las navieras publican sus puestos y los alumnos, sus perfiles para que los recluten. Así dan el salto del aula al barco.",
          kind: "Empleo",
        },
        {
          key: "adoption",
          title: "Azoopta",
          body: "Plataforma de adopción de animales de ámbito nacional, para dar visibilidad a los animales en adopción y ponerlos en contacto con quien quiere adoptar.",
          kind: "Plataforma nacional",
        },
        {
          key: "telegram",
          title: "Bots para Telegram",
          body: "Varios bots hechos a medida para automatizar tareas y dar servicio directamente desde Telegram.",
          kind: "Automatización",
        },
      ],
    },
    stack: {
      title: "Con qué trabajo",
      groups: [
        { name: "Backend", items: ["PHP 8", "CodeIgniter 4", "CodeIgniter 3", "APIs REST", "Composer", "Node.js"] },
        { name: "Frontend", items: ["JavaScript", "jQuery", "React", "HTML y CSS", "Bootstrap", "Leaflet"] },
        { name: "Datos e integraciones", items: ["MongoDB", "MySQL", "Redis", "OpenAI", "Stripe", "Postmark", "Google Maps", "Catastro"] },
        { name: "Herramientas", items: ["Git", "Linux", "PHPUnit", "Vite", "Claude Code"] },
      ],
    },
    manifesto: {
      label: "Mi forma de entender el trabajo",
      lead: "En un mundo donde la IA empieza a tomar el control,",
      point: "{el factor humano} y {el compromiso} se convierten en el verdadero valor.",
    },
    contactSection: {
      title: "¿Hablamos?",
      body: "Si tienes una oferta o un proyecto en el que encaje, escríbeme. También estoy abierto a trabajos freelance. Respondo rápido.",
      cta: "Escríbeme",
      copy: "Copiar email",
      copied: "Copiado",
    },
    footer: "Hecho con React y Vite.",
    chat: {
      open: "Habla con mi yo digital",
      openLabel: "Hablar con mi yo digital (versión IA)",
      title: "Jose Mesa",
      subtitle: "Versión IA · responde al momento",
      greeting: "¡Hola! Soy la versión IA de Jose. Pregúntame lo que quieras sobre mi experiencia, mi stack o mis proyectos y te respondo como lo haría yo. Por cierto, también estoy abierto a trabajos freelance.",
      suggestions: ["¿Cuántos años de experiencia tienes?", "¿Qué has hecho en Zoddak?", "¿Con qué tecnologías trabajas?", "¿Trabajas en remoto?"],
      placeholder: "Escribe tu pregunta",
      inputLabel: "Tu pregunta",
      send: "Enviar",
      close: "Cerrar el chat",
      reset: "Empezar una conversación nueva",
      typing: "Escribiendo",
      note: "Respuestas generadas por IA a partir de mi perfil. Para algo importante,",
      noteLink: "escríbeme",
    },
  },

  en: {
    nav: {
      about: "About",
      experience: "Experience",
      projects: "Projects",
      stack: "Stack",
      cta: "Get in touch",
      theme: "Toggle theme",
      lang: "Cambiar a español",
      menu: "Open menu",
    },
    hero: {
      hello: "Hi, I'm Jose Mesa.",
      role: "Full stack developer.",
      sub: "For almost three years I've been building Zoddak, a real estate SaaS, with PHP, MongoDB, JavaScript and AI.",
      primary: "See experience",
      deco: { off: "Turn off the seasonal decoration", on: "Turn the seasonal decoration back on" },
      photoAlt: "Jose Mesa smiling, standing with hands in pockets",
    },
    about: {
      title: "About me",
      p1: "Before writing code I was a chef and worked in retail, although programming had been on my mind for a long time: as a teenager, around 2005, I was already building my first websites with WordPress. In 2020 I started teaching myself, and in 2023 I took the step of training properly. I don't see my earlier career as a detour: it's exactly what made me the developer I am.",
      p2: "I love cooking for its creativity and its care for every detail. In retail I loved dealing directly with customers, something that fits my personality perfectly. Today I bring those same values to development: creative solutions, attention to detail and a constant focus on the people who will use what I build.",
      p3: "I'm from Málaga, I live in Mijas Costa and, outside work, you'll find me doing CrossFit, holding a controller or hooked on a crime novel.",
      file: {
        label: "Case file no. 042",
        name: "Jose Mesa",
        rows: [
          ["Origin", "Málaga"],
          ["Whereabouts", "Mijas Costa"],
          ["Priors", "Chef, retail"],
          ["Occupation", "Full stack developer"],
          ["Weaknesses", "CrossFit, video games, crime novels"],
        ],
        stamp: "Case open",
        note: "Last seen leaving the CrossFit box. Suspected of spending whole nights with a controller or a crime novel.",
      },
    },
    experience: {
      title: "Experience",
      role: "Full Stack Developer",
      company: "Zoddak",
      period: "2024 - Present",
      summary:
        "Zoddak is a SaaS platform for real estate agencies on the Costa del Sol and Costa Blanca. I've been on the team since development of the platform began, and I work across the whole product: backend, frontend, third-party integrations and data.",
      stats: [
        { value: "Almost 3", label: "years on the product, since day one" },
        { value: "1,200+", label: "commits since the CI4 migration" },
      ],
      visit: "Visit zoddak.com",
      items: {
        ai: {
          title: "AI inside the product",
          body: "Property reports and valuations generated with the OpenAI API, plus an advanced chatbot that brings the platform's most complex features within reach of a simple conversation, mobile included.",
        },
        migration: {
          title: "Migration to CodeIgniter 4",
          body: "Moved the legacy CI3 codebase to CI4 through a compatibility layer, without taking the service down.",
        },
        crm: {
          title: "CRM and MLS",
          body: "A CRM with contacts and leads assignable to each agent, import and export, documents, activity history and a diary with a calendar and an events board. Plus an MLS so agencies can share listings: it covers real estate association MLSs, selling permissions, per-agency visibility control and saved searches with their matches.",
        },
        portals: {
          title: "Property portals",
          body: "Publishing listings to portals through feeds and APIs, and automatic capture of the leads that arrive by email from Idealista, Fotocasa, Pisos.com, Habitaclia or Kyero, which go straight into the CRM. Plus a search engine that aggregates listings from several sources and flags duplicates.",
        },
        payments: {
          title: "Payments and plans",
          body: "Per-market plans on Stripe and add-ons sold separately, such as agency websites, the WordPress plugin or feeds, with free trials, renewals, reminders and promotions. Plus a pricing API that feeds the public website.",
        },
        comms: {
          title: "Newsletters, email and PDF",
          body: "A complete newsletter system: a drag-and-drop visual editor with custom templates, properties and developments from the platform inserted through a search tool, segmented lists from the CRM, scheduled sends processed in the background, and open and click stats for each recipient. Plus transactional email with Postmark and PDF proposals.",
        },
        sites: {
          title: "Websites for agencies",
          body: "My own idea: customizable websites for small agencies without a big budget, with a home page and blog, a new-build search and a showcase of their listings, on a Zoddak domain or their own. For those who already have a site, a WordPress plugin.",
          link: { href: "https://agency.zoddak.com/mre-agency/", label: "See an example" },
        },
        valuations: {
          title: "Property valuation tool",
          body: "It finds the property by cadastral reference or address, lets you mark the area on the map with a radius, a polygon or by district, and compares it with comparables from portals, the MLS and new developments. It works out the market value and the range between a quick sale and a high offer, and produces a PDF report with the agency's branding, maps and several templates.",
        },
        more: {
          title: "Also",
          tags: ["Spanish Cadastre API", "Google Maps & Places", "Google Translate", "reCAPTCHA", "OpenStreetMap geocoding", "IMAP email", "PWA", "Leaflet maps", "Spanish / English i18n", "PHPUnit tests", "Training platform"],
        },
      },
    },
    projects: {
      title: "Other projects",
      intro: "Besides Zoddak, I have built these projects.",
      items: [
        {
          key: "embarcapp",
          title: "EmbarcApp",
          body: "A platform that connects shipping companies with newly graduated students: companies post their job openings and students publish their profiles to be recruited, helping them make the jump from the classroom to the ship.",
          kind: "Jobs",
        },
        {
          key: "adoption",
          title: "Azoopta",
          body: "A nationwide animal adoption platform that gave animals up for adoption more visibility and connected them with people looking to adopt.",
          kind: "Nationwide platform",
        },
        {
          key: "telegram",
          title: "Telegram bots",
          body: "Several custom bots that automate tasks and provide services straight from Telegram.",
          kind: "Automation",
        },
      ],
    },
    stack: {
      title: "What I work with",
      groups: [
        { name: "Backend", items: ["PHP 8", "CodeIgniter 4", "CodeIgniter 3", "REST APIs", "Composer", "Node.js"] },
        { name: "Frontend", items: ["JavaScript", "jQuery", "React", "HTML & CSS", "Bootstrap", "Leaflet"] },
        { name: "Data & integrations", items: ["MongoDB", "MySQL", "Redis", "OpenAI", "Stripe", "Postmark", "Google Maps", "Spanish Cadastre"] },
        { name: "Tools", items: ["Git", "Linux", "PHPUnit", "Vite", "Claude Code"] },
      ],
    },
    manifesto: {
      label: "How I see the work",
      lead: "In a world where AI is starting to take control,",
      point: "{the human factor} and {commitment} become what truly matters.",
    },
    contactSection: {
      title: "Let's talk",
      body: "If you have a role or a project where I'd fit, get in touch. I'm also open to freelance work. I reply fast.",
      cta: "Get in touch",
      copy: "Copy email",
      copied: "Copied",
    },
    footer: "Built with React and Vite.",
    chat: {
      open: "Chat with my digital self",
      openLabel: "Chat with my digital self (AI version)",
      title: "Jose Mesa",
      subtitle: "AI version · replies instantly",
      greeting: "Hi! I'm Jose's AI version. Ask me anything about my experience, my stack or my projects and I'll answer the way I would. By the way, I'm also open to freelance work.",
      suggestions: ["How many years of experience do you have?", "What have you built at Zoddak?", "What tech do you work with?", "Do you work remotely?"],
      placeholder: "Type your question",
      inputLabel: "Your question",
      send: "Send",
      close: "Close the chat",
      reset: "Start a new conversation",
      typing: "Typing",
      note: "AI-generated answers based on my profile. For anything important,",
      noteLink: "email me",
    },
  },
};
