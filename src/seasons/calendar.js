// Calendario temático del portfolio.
// Según la fecha del visitante se elige UN tema: el primero de EVENTS que encaje gana,
// y si no encaja ninguno se usa la estación del año (SEASONS).
//
// Cada tema define:
//   accent  [oscuro, claro]  color de énfasis en cada modo
//   fx      animación de fondo: una capa o una lista de capas { kind, colors, count, ... }
//           (tipos en particles.js; con kind "shapes" se eligen dibujos de shapes.js)
//   icon    nombre del icono de Phosphor para la etiqueta del hero
//   badge   texto de la etiqueta { es, en }
//   name    (días con ...weekOf) nombre con artículo para el resto de su semana
//           (fx y badge también pueden ser una función de la fecha, ver Nochevieja)
//   info    (opcional) explicación que se abre al pulsar la etiqueta { es, en }
//   stamp   (opcional) texto del sello del expediente en "Sobre mí"
//
// Para probar un tema: ?tema=halloween   o una fecha: ?fecha=2026-10-30

// Domingo de Pascua (algoritmo de Meeus/Jones/Butcher, calendario gregoriano).
export function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const ymd = (y, m, d) => new Date(y, m - 1, d);
// Suma días de calendario (no milisegundos: así el cambio de hora no descuadra nada).
const addDays = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
const between = (date, from, to) => date >= from && date <= to;
// mm-dd como número comparable: 12-20 -> 1220
const md = (date) => (date.getMonth() + 1) * 100 + date.getDate();
const onDay = (m, d) => (date) => md(date) === m * 100 + d;
const inRange = (from, to) => (date) => {
  const v = md(date);
  return from <= to ? v >= from && v <= to : v >= from || v <= to; // admite cruzar el año
};

// Feria de Málaga: de sábado a sábado; empieza el último sábado antes del 19 de agosto
// (cuadra con 2023, 2024, 2025 y 2026). El viernes anterior hay fuegos y pregón.
function feria(date) {
  const y = date.getFullYear();
  const d19 = ymd(y, 8, 19);
  const back = ((d19.getDay() - 6 + 7) % 7) || 7;
  const start = addDays(d19, -back);
  return between(date, addDays(start, -1), addDays(start, 7));
}

// Días señalados que se muestran toda su semana, de lunes a domingo: antes del día
// se anuncian y después se cuentan en pasado. `day(año)` da la fecha del evento.
// El día exacto gana a todo; el resto de la semana solo se muestra si no hay otro
// evento (ver themeFor) y cambia el texto (ver around).
const weekOf = (m, d) => {
  const day = typeof m === "function" ? m : (y) => ymd(y, m, d);
  return { day, match: (date) => date.getTime() === day(date.getFullYear()).getTime() };
};
const monday = (date) => addDays(date, -((date.getDay() + 6) % 7));
// "before" si el día llega más adelante esta semana, "after" si ya pasó esta semana.
const weekPart = (theme, date) => {
  if (!theme.day) return null;
  const day = theme.day(date.getFullYear());
  const mon = monday(day);
  if (date < day && date >= mon) return "before";
  if (date > day && date <= addDays(mon, 6)) return "after";
  return null;
};

// Días que siguen una regla: n-ésimo día de la semana del mes (wd: 0 = domingo ... 6 = sábado)
// o el último de ese día de la semana en el mes.
const nthWeekday = (m, wd, n) => (y) => {
  const first = ymd(y, m, 1);
  return addDays(first, ((wd - first.getDay() + 7) % 7) + (n - 1) * 7);
};
const lastWeekday = (m, wd) => (y) => {
  const last = ymd(y, m + 1, 0);
  return addDays(last, -((last.getDay() - wd + 7) % 7));
};
// Día de Internet Segura: martes de la segunda semana de febrero, contando como primera
// la que tiene el primer jueves (cuadra con 2023-2027: 7, 6, 11 y 10 de febrero, 9 de 2027).
const saferInternetDay = (y) => addDays(nthWeekday(2, 4, 1)(y), 5);
// Años desde una fecha, para los aniversarios ("Linux cumple 36 años").
const since = (year) => (date) => date.getFullYear() - year;

// Día del Programador: día 256 del año (13 de septiembre, 12 en bisiestos).
const programmerDay = (y) => ymd(y, 1, 256);

// Carnaval de Málaga: del sábado 57 días antes de Pascua al domingo 49 días antes
// (cuadra con 2025: 22 feb - 2 mar, y 2026: 7 - 15 feb).
function carnival(date) {
  const e = easter(date.getFullYear());
  return between(date, addDays(e, -57), addDays(e, -49));
}

// Año que empieza: el 31 de diciembre ya cuenta el siguiente.
const newYear = (date) => date.getFullYear() + (date.getMonth() === 11 ? 1 : 0);

// Eventos con fecha conocida solo para ciertos años: { 2027: ["06-24", "07-25"], ... }
// Hay que añadir el año nuevo cuando se publiquen las fechas.
const dated = (table) => (date) => {
  const r = table[date.getFullYear()];
  if (!r) return false;
  const [m1, d1] = r[0].split("-").map(Number), [m2, d2] = r[1].split("-").map(Number);
  const v = md(date);
  return v >= m1 * 100 + d1 && v <= m2 * 100 + d2;
};

// Semana Negra de Gijón: diez días desde el primer viernes de julio
// (cuadra con 2025: 4 jul y 2026: 3-12 jul; aproximado).
function semanaNegra(date) {
  const y = date.getFullYear();
  const jul1 = ymd(y, 7, 1);
  const start = addDays(jul1, (5 - jul1.getDay() + 7) % 7);
  return between(date, start, addDays(start, 9));
}

export const EVENTS = [
  // ---- días sueltos primero: ganan a los periodos largos
  {
    id: "inocentes", match: onDay(12, 28), icon: "MaskHappy",
    accent: ["#ff6b3d", "#ec5a2b"],
    // Solo monigotes de papel (sin nada navideño, aunque caiga en plenas fiestas).
    fx: [
      { kind: "shapes", shapes: [["doll", 1]], size: [18, 28], speed: [30, 55], count: 14 },
      { kind: "shapes", shapes: [["doll", 1]], size: [36, 54], speed: [18, 32], count: 8 },
    ],
    badge: { es: "28 de diciembre: hoy no te creas nada", en: "Dec 28th, Spain's April Fools: trust nothing" },
    info: {
      es: "En España, el 28 de diciembre es el día de las bromas, como el April Fools'. La tradición es pegar monigotes de papel en la espalda de la gente sin que se dé cuenta, y hasta los periódicos y las teles cuelan alguna noticia falsa, la «inocentada».",
      en: "In Spain, December 28th is the day for pranks, like April Fools'. The tradition is to stick paper dolls on people's backs without them noticing, and even newspapers and TV channels slip in a fake news story, the «inocentada».",
    },
    stamp: { es: "¡Inocente!", en: "Gotcha!" },
  },
  {
    id: "nochevieja", match: inRange(1231, 101), icon: "Champagne",
    accent: ["#f5c542", "#a87b12"],
    // Confeti dorado, fuegos artificiales y el año que empieza en grande al fondo.
    fx: (date) => [
      { kind: "bigtext", text: String(newYear(date)), colors: ["#f5c542", "#fff3c4"], colorsLight: ["#a87b12", "#e0b84a"] },
      { kind: "confetti", colors: ["#f5c542", "#ffd970", "#e0a82e", "#fff3c4"], colorsLight: ["#d9a514", "#b8860b", "#e8c25a", "#a87b12"], count: 45 },
      { kind: "fireworks", colors: ["#f5c542", "#ffffff", "#ff6b3d", "#7cc4ff"], colorsLight: ["#d9a514", "#ff6b3d", "#2f74e8", "#e23a7a"], count: 3 },
    ],
    badge: (date) => ({ es: `¡Feliz ${newYear(date)}!`, en: `Happy ${newYear(date)}!` }),
    info: {
      es: "En España se toman doce uvas, una por cada campanada de medianoche, para tener suerte el año nuevo. Casi todo el país las sigue por la tele desde el reloj de la Puerta del Sol de Madrid, y el reto es no atragantarse.",
      en: "In Spain we eat twelve grapes, one per midnight chime, for luck in the new year. Almost the whole country follows the chimes on TV from the clock at Madrid's Puerta del Sol, and the challenge is not to choke.",
    },
    stamp: { es: "Año nuevo", en: "New year" },
  },
  {
    id: "sanvalentin", ...weekOf(2, 14),
    name: { es: "San Valentín", en: "Valentine's Day" }, icon: "Heart",
    accent: ["#ff5c8a", "#d63a6a"],
    fx: [
      { kind: "hearts", colors: ["#ff5c8a", "#ff9bb8", "#ff3d6e"], count: 16 },
      { kind: "shapes", shapes: [["heart", 1]], colors: ["#ff5c8a", "#ff3d6e", "#ff9bb8"], size: [20, 32], count: 10 },
    ],
    badge: { es: "Feliz San Valentín", en: "Happy Valentine's Day" },
    info: {
      es: "El 14 de febrero es el día de los enamorados: flores, cartas y cenas para dos. Y también un buen día para decirle a tu código que lo quieres, aunque no compile a la primera.",
      en: "February 14th is the day for lovers: flowers, letters and dinners for two. And a good day to tell your code you love it, even when it doesn't compile on the first try.",
    },
  },
  {
    id: "andalucia", ...weekOf(2, 28),
    name: { es: "el Día de Andalucía", en: "Andalusia Day" }, icon: "Flag",
    accent: ["#2ecc71", "#138a48"],
    fx: { kind: "confetti", colors: ["#2ecc71", "#ffffff", "#138a48"], colorsLight: ["#2ecc71", "#138a48", "#a7e9c3"], count: 55 },
    badge: { es: "Feliz Día de Andalucía", en: "Happy Andalusia Day" },
    info: {
      es: "Fiesta de Andalucía: recuerda el referéndum del 28 de febrero de 1980, en el que los andaluces votaron por su autonomía. Se celebra con la bandera verde y blanca en balcones y colegios, y en muchas casas con un desayuno de pan con aceite.",
      en: "Andalusia's regional day marks the referendum of 28 February 1980, when Andalusians voted for self-government. It's celebrated with the green and white flag on balconies and in schools, and in many homes with a breakfast of bread and olive oil.",
    },
  },
  {
    id: "8m", ...weekOf(3, 8),
    name: { es: "el 8M, Día Internacional de la Mujer", en: "International Women's Day (8M)" }, icon: "FlowerTulip",
    accent: ["#b57bff", "#8a4fe0"],
    fx: { kind: "petals", colors: ["#b57bff", "#d9b8ff", "#8a4fe0"], count: 30 },
    badge: { es: "8M · Día Internacional de la Mujer", en: "8M · International Women's Day" },
    info: {
      es: "Día Internacional de la Mujer, por la igualdad entre mujeres y hombres. Se celebra desde principios del siglo XX y la ONU lo adoptó en 1975. En España, el 8M llena las calles de manifestaciones cada año.",
      en: "International Women's Day, for equality between women and men. It has been held since the early 20th century and the UN adopted it in 1975. In Spain, 8M fills the streets with marches every year.",
    },
  },
  {
    id: "pi", ...weekOf(3, 14),
    name: { es: "el Día de π", en: "Pi Day" }, icon: "Pi",
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: { kind: "glyphs", chars: "3.14159265358979323846264338327950288419716939937510π", colors: ["#4fc3f7", "#9fdcfb"], colorsLight: ["#1a7fc0", "#5aa9da"], count: 40 },
    badge: { es: "Día de π · 3,14159…", en: "Pi Day · 3.14159…" },
    info: {
      es: "El 14 de marzo se escribe 3/14 en inglés, como los primeros dígitos de π. Lo empezó a celebrar el museo Exploratorium de San Francisco en 1988, coincide con el cumpleaños de Einstein y desde 2020 es también el Día Internacional de las Matemáticas.",
      en: "March 14th is written 3/14, like the first digits of π. San Francisco's Exploratorium museum started celebrating it in 1988, it's also Einstein's birthday, and since 2020 it has been the International Day of Mathematics too.",
    },
  },
  {
    id: "libro", ...weekOf(4, 23),
    name: { es: "el Día del Libro", en: "World Book Day" }, icon: "BookOpen",
    accent: ["#e8b04a", "#9a6512"],
    fx: { kind: "glyphs", serif: true, chars: "abcdefghijklmnñopqrstuvwxyz¿?¡!«»", colors: ["#e8d5b0", "#e8b04a"], colorsLight: ["#9a6512", "#c49a5a"], count: 36 },
    badge: { es: "Día del Libro · ¿una de novela negra?", en: "World Book Day · fancy a crime novel?" },
    info: {
      es: "El 23 de abril es el Día Internacional del Libro, elegido por la UNESCO en 1995 porque es la fecha con la que se recuerda la muerte de Cervantes y de Shakespeare, en 1616. Y la novela negra es una de mis aficiones.",
      en: "April 23rd is World Book Day, chosen by UNESCO in 1995 because it's the date that commemorates the deaths of Cervantes and Shakespeare in 1616. And crime fiction is one of my favourite things.",
    },
    stamp: { es: "Caso literario", en: "Literary case" },
  },
  {
    id: "friki", ...weekOf(5, 25),
    name: { es: "el Día del Orgullo Friki", en: "Geek Pride Day" }, icon: "GameController",
    accent: ["#4cff9a", "#0f9d58"],
    fx: [
      // Piezas de bloques cayendo rectas, más alguna moneda y corazón de 8 bits.
      { kind: "shapes", shapes: [["block", 1]], colors: ["#4cff9a", "#ff5c8a", "#4fc3f7", "#f5c542", "#b06bff", "#ff8c42"], colorsLight: ["#16b364", "#e83a6c", "#1e9bd7", "#e0a800", "#8a4fe0", "#f07020"], size: [36, 56], speed: [35, 70], sway: 0, wobble: 0, count: 16 },
      { kind: "shapes", shapes: [["coin", 1], ["pixelheart", 1]], size: [20, 28], count: 6 },
    ],
    badge: { es: "Día del Orgullo Friki", en: "Geek Pride Day" },
    info: {
      es: "Un día para celebrar los videojuegos, el cómic, el rol y la ciencia ficción. Nació en España en 2006 y se celebra el 25 de mayo porque ese día de 1977 se estrenó la primera Star Wars. Coincide además con el Día de la Toalla, en honor a Douglas Adams.",
      en: "A day to celebrate video games, comics, role-playing and sci-fi. It started in Spain in 2006 and falls on May 25th because the first Star Wars came out on that day in 1977. It's also Towel Day, in honour of Douglas Adams.",
    },
    stamp: { es: "Nivel desbloqueado", en: "Level unlocked" },
  },
  {
    id: "orgullo", ...weekOf(6, 28),
    name: { es: "el Orgullo LGTBIQ+", en: "Pride Day" }, icon: "Rainbow",
    accent: ["#ff5fa2", "#d6337a"],
    fx: { kind: "confetti", colors: ["#e40303", "#ff8c00", "#ffed00", "#008026", "#24408e", "#732982"], count: 60 },
    badge: { es: "Orgullo LGTBIQ+", en: "Pride" },
    info: {
      es: "El Orgullo LGTBIQ+ recuerda los disturbios de Stonewall, en Nueva York, el 28 de junio de 1969, que marcaron el inicio del movimiento por los derechos LGTBIQ+. El de Madrid es uno de los más grandes de Europa.",
      en: "Pride commemorates the Stonewall riots in New York on 28 June 1969, which marked the start of the LGBTQ+ rights movement. Madrid's is one of the biggest in Europe.",
    },
  },
  {
    id: "programador", ...weekOf(programmerDay),
    name: { es: "el Día del Programador", en: "Programmers' Day" }, icon: "Code",
    accent: ["#39d98a", "#0f8a50"],
    fx: { kind: "glyphs", mono: true, chars: "01", colors: ["#39d98a", "#1f7a4d"], colorsLight: ["#0f8a50", "#7cc9a2"], count: 45 },
    badge: { es: "Día del Programador · día 256 del año", en: "Programmers' Day · day 256 of the year" },
    info: {
      es: "Se celebra el día 256 del año porque 256 es el número de valores distintos que caben en un byte (8 bits). Por eso cae el 13 de septiembre, o el 12 en años bisiestos. En Rusia es un día oficial desde 2009.",
      en: "It falls on day 256 of the year because that's how many different values fit in one byte (8 bits). So it's September 13th, or the 12th in leap years. In Russia it has been an official day since 2009.",
    },
    stamp: { es: "0x100", en: "0x100" },
  },

  // ---- días tecnológicos (también se anuncian desde el lunes)
  {
    id: "privacidad", ...weekOf(1, 28), icon: "ShieldCheck",
    name: { es: "el Día de la Protección de Datos", en: "Data Privacy Day" },
    accent: ["#5ad1b0", "#11806a"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, chars: "•*", scale: 1.6, alpha: 0.55, colors: ["#5ad1b0", "#9be8d3"], colorsLight: ["#11806a", "#4fb398"], count: 30 },
      { kind: "shapes", shapes: [["lock", 3], ["shield", 1]], colors: ["#5ad1b0", "#3aa88a"], size: [26, 40], count: 10 },
    ],
    badge: { es: "Día de la Protección de Datos", en: "Data Privacy Day" },
    info: {
      es: "El 28 de enero es el Día Europeo de la Protección de Datos, porque ese día de 1981 se firmó el Convenio 108 del Consejo de Europa, el primer tratado internacional sobre privacidad. Buen momento para revisar contraseñas y los permisos de tus apps.",
      en: "January 28th is Data Protection Day in Europe, because on that day in 1981 the Council of Europe's Convention 108 was signed, the first international treaty on privacy. A good moment to review your passwords and your apps' permissions.",
    },
    stamp: { es: "Confidencial", en: "Confidential" },
  },
  {
    id: "internetsegura", ...weekOf(saferInternetDay), icon: "ShieldWarning",
    name: { es: "el Día de Internet Segura", en: "Safer Internet Day" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "shapes", shapes: [["shield", 2], ["lock", 1], ["wifi", 1]], colors: ["#4fc3f7", "#2f74e8", "#5ad1b0"], size: [26, 40], count: 14 },
    ],
    badge: { es: "Día de Internet Segura", en: "Safer Internet Day" },
    info: {
      es: "Se celebra cada febrero en más de cien países para promover un uso seguro y responsable de internet, sobre todo entre niños y jóvenes. Lo impulsa la Unión Europea desde 2004.",
      en: "It's held every February in over a hundred countries to promote safe and responsible use of the internet, especially among children and young people. The European Union has backed it since 2004.",
    },
  },
  {
    id: "cienciamujer", ...weekOf(2, 11), icon: "Flask",
    name: { es: "el Día de la Mujer y la Niña en la Ciencia", en: "the International Day of Women and Girls in Science" },
    accent: ["#b57bff", "#8a4fe0"],
    fx: [
      { kind: "shapes", shapes: [["flask", 2], ["atom", 2]], colors: ["#b57bff", "#4fc3f7", "#ff9bb8"], colorsLight: ["#8a4fe0", "#1a7fc0", "#e86a8f"], size: [26, 42], count: 14 },
    ],
    badge: { es: "Día de la Mujer y la Niña en la Ciencia", en: "Women and Girls in Science Day" },
    info: {
      es: "La ONU lo proclamó en 2015 para dar visibilidad a las científicas y animar a más niñas a estudiar ciencia y tecnología. Ada Lovelace, Grace Hopper o Margaret Hamilton, que dirigió el equipo que programó el software del Apolo 11, son algunos de los nombres que se recuerdan.",
      en: "The UN proclaimed it in 2015 to make women scientists visible and encourage more girls to study science and technology. Ada Lovelace, Grace Hopper and Margaret Hamilton, who led the team that wrote the Apollo 11 software, are some of the names remembered.",
    },
  },
  {
    id: "web", ...weekOf(3, 12), icon: "Globe",
    name: { es: "el cumpleaños de la Web", en: "the Web's birthday" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["www", "http://", "<a>", "</>", "://", "html"], scale: 1.2, alpha: 0.6, colors: ["#4fc3f7", "#9fdcfb"], colorsLight: ["#1a7fc0", "#5aa9da"], count: 26 },
      { kind: "shapes", shapes: [["globe", 1]], colors: ["#4fc3f7", "#9fdcfb"], colorsLight: ["#1a7fc0", "#2f74e8"], size: [28, 44], count: 8 },
    ],
    badge: (date) => { const n = since(1989)(date); return { es: `La Web cumple ${n} años`, en: `The Web turns ${n}` }; },
    info: {
      es: "El 12 de marzo de 1989, Tim Berners-Lee presentó en el CERN su propuesta de un sistema de información con hipertexto: el origen de la World Wide Web. No es lo mismo que internet, que ya existía: la web es lo que funciona encima.",
      en: "On 12 March 1989, Tim Berners-Lee presented at CERN his proposal for a hypertext information system: the origin of the World Wide Web. It's not the same as the internet, which already existed: the web is what runs on top of it.",
    },
  },
  {
    id: "backup", ...weekOf(3, 31), icon: "FloppyDisk",
    name: { es: "el Día Mundial del Backup", en: "World Backup Day" },
    accent: ["#7c8cff", "#4f5bd5"],
    fx: [
      { kind: "shapes", shapes: [["floppy", 1]], colors: ["#4f5bd5", "#e63946", "#2a2a30", "#2ecc71"], size: [26, 40], count: 14 },
    ],
    badge: { es: "Día Mundial del Backup · ¿tienes copia?", en: "World Backup Day · got a copy?" },
    info: {
      es: "El 31 de marzo se recuerda hacer copias de seguridad, justo antes del 1 de abril, el día de las bromas en el mundo anglosajón: que no te pille sin backup. La regla clásica es 3-2-1: tres copias, en dos soportes distintos y una fuera de casa.",
      en: "March 31st is the day to remember backups, right before April Fools' Day: don't get caught without one. The classic rule is 3-2-1: three copies, on two different media, one of them off-site.",
    },
    stamp: { es: "Copia de seguridad", en: "Backed up" },
  },
  {
    id: "ninastic", ...weekOf(nthWeekday(4, 4, 4)), icon: "Laptop",
    name: { es: "el Día de las Niñas en las TIC", en: "Girls in ICT Day" },
    accent: ["#ff8ae2", "#d63a9a"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, chars: "{}<>/;=", scale: 1.5, alpha: 0.55, colors: ["#ff8ae2", "#b57bff"], colorsLight: ["#d63a9a", "#8a4fe0"], count: 26 },
      { kind: "shapes", shapes: [["laptop", 1]], colors: ["#ff8ae2", "#b57bff", "#4fc3f7"], size: [28, 42], count: 8 },
    ],
    badge: { es: "Día de las Niñas en las TIC", en: "Girls in ICT Day" },
    info: {
      es: "Lo promueve la Unión Internacional de Telecomunicaciones (UIT) desde 2011, el cuarto jueves de abril, para animar a más chicas a estudiar y trabajar en tecnología.",
      en: "The International Telecommunication Union (ITU) has promoted it since 2011, on the fourth Thursday of April, to encourage more girls to study and work in technology.",
    },
  },
  {
    id: "webpublica", ...weekOf(4, 30), icon: "Browser",
    name: { es: "el aniversario de la Web libre", en: "the anniversary of the open Web" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["www", "http://", "<html>", "free", "open"], scale: 1.2, alpha: 0.6, colors: ["#4fc3f7", "#4cff9a"], colorsLight: ["#1a7fc0", "#16b364"], count: 26 },
      { kind: "shapes", shapes: [["globe", 2], ["unlock", 1]], colors: ["#4fc3f7", "#4cff9a"], colorsLight: ["#1a7fc0", "#16b364"], size: [26, 40], count: 8 },
    ],
    badge: (date) => { const n = since(1993)(date); return { es: `La Web es de todos desde hace ${n} años`, en: `The Web has been open to all for ${n} years` }; },
    info: {
      es: "El 30 de abril de 1993, el CERN puso el software de la World Wide Web en el dominio público, para que cualquiera pudiera usarlo sin pagar. Gracias a eso la web creció como creció.",
      en: "On 30 April 1993, CERN put the World Wide Web software in the public domain, so anyone could use it for free. That's why the web grew the way it did.",
    },
  },
  {
    id: "starwars", ...weekOf(5, 4), icon: "Planet",
    name: { es: "el Día de Star Wars", en: "Star Wars Day" },
    accent: ["#f5c542", "#a87b12"],
    fx: [
      { kind: "stars", colors: ["#ffffff", "#fff3c4", "#9fdcfb"], colorsLight: ["#c9a23a", "#5a6270"], count: 60 },
      { kind: "shapes", shapes: [["planet", 2], ["rocket", 1]], colors: ["#ff8c42", "#4fc3f7", "#b57bff"], size: [26, 42], count: 8 },
    ],
    badge: { es: "May the 4th be with you", en: "May the 4th be with you" },
    info: {
      es: "En inglés, «May the Fourth» (4 de mayo) suena como «May the Force», de la frase de la saga «que la Fuerza te acompañe». Por eso los fans de la galaxia muy, muy lejana lo celebran cada año.",
      en: "\"May the Fourth\" sounds like \"May the Force\", from the saga's line \"May the Force be with you\". That's why fans of the galaxy far, far away celebrate it every year.",
    },
  },
  {
    id: "internet", ...weekOf(5, 17), icon: "WifiHigh",
    name: { es: "el Día de Internet", en: "Internet Day" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "shapes", shapes: [["wifi", 2], ["globe", 1]], colors: ["#4fc3f7", "#4cff9a", "#b57bff"], colorsLight: ["#1a7fc0", "#16b364", "#8a4fe0"], size: [26, 42], count: 14 },
    ],
    badge: { es: "Feliz Día de Internet", en: "Happy Internet Day" },
    info: {
      es: "El 17 de mayo es el Día Mundial de las Telecomunicaciones y de la Sociedad de la Información, y en España se celebra como Día de Internet. La fecha recuerda la fundación de la Unión Internacional de Telecomunicaciones, en 1865.",
      en: "May 17th is World Telecommunication and Information Society Day, celebrated in Spain as Internet Day. The date marks the founding of the International Telecommunication Union in 1865.",
    },
  },
  {
    id: "accesibilidad", ...weekOf(nthWeekday(5, 4, 3)), icon: "Wheelchair",
    name: { es: "el Día de la Accesibilidad Digital", en: "Global Accessibility Awareness Day" },
    accent: ["#5b9bff", "#2f74e8"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["a11y", "alt=\"\"", "aria", "Tab ⇥", "WCAG"], scale: 1.1, alpha: 0.55, colors: ["#5b9bff", "#9fc3ff"], colorsLight: ["#2f74e8", "#5a8fd8"], count: 22 },
      { kind: "shapes", shapes: [["access", 1]], colors: ["#2f74e8", "#5b9bff"], size: [26, 40], count: 8 },
    ],
    badge: { es: "Día de la Accesibilidad Digital", en: "Global Accessibility Awareness Day" },
    info: {
      es: "El tercer jueves de mayo se habla de accesibilidad digital: webs y apps que se puedan usar con lector de pantalla, solo con teclado o con poca visión. Nació en 2012 a partir de un artículo del desarrollador Joe Devon.",
      en: "On the third Thursday of May the focus is digital accessibility: websites and apps you can use with a screen reader, a keyboard only or low vision. It started in 2012 from a blog post by developer Joe Devon.",
    },
  },
  {
    id: "turing", ...weekOf(6, 23), icon: "Brain",
    name: { es: "el cumpleaños de Alan Turing", en: "Alan Turing's birthday" },
    accent: ["#39d98a", "#0f8a50"],
    fx: [
      { kind: "glyphs", mono: true, chars: "01", colors: ["#39d98a", "#1f7a4d"], colorsLight: ["#0f8a50", "#7cc9a2"], count: 30 },
      { kind: "shapes", shapes: [["gear", 1]], colors: ["#39d98a", "#c9a23a"], colorsLight: ["#0f8a50", "#a87b12"], size: [24, 40], count: 8 },
    ],
    badge: (date) => { const n = since(1912)(date); return { es: `Alan Turing nació hace ${n} años`, en: `Alan Turing was born ${n} years ago` }; },
    info: {
      es: "Alan Turing nació el 23 de junio de 1912. En 1936 describió la máquina de Turing, la base teórica de los ordenadores; ayudó a descifrar Enigma en la Segunda Guerra Mundial y planteó el famoso test para saber si una máquina piensa.",
      en: "Alan Turing was born on 23 June 1912. In 1936 he described the Turing machine, the theoretical basis of computers; he helped break Enigma in World War II and proposed the famous test of whether a machine can think.",
    },
  },
  {
    id: "luna", ...weekOf(7, 20), icon: "Rocket",
    name: { es: "el aniversario de la llegada a la Luna", en: "the Moon landing anniversary" },
    accent: ["#c9ccd3", "#5a6270"],
    fx: [
      { kind: "stars", colors: ["#ffffff", "#fff3c4"], colorsLight: ["#9c7414", "#5a6270"], count: 60 },
      { kind: "shapes", shapes: [["rocket", 2], ["planet", 1]], colors: ["#c9ccd3", "#ff8c42"], size: [28, 44], count: 8 },
    ],
    badge: (date) => { const n = since(1969)(date); return { es: `${n} años de la llegada a la Luna`, en: `${n} years since the Moon landing` }; },
    info: {
      es: "El 20 de julio de 1969, el Apolo 11 llegó a la Luna. El ordenador de a bordo tenía unos 4 KB de memoria RAM, y el software lo escribió un equipo dirigido por Margaret Hamilton.",
      en: "On 20 July 1969, Apollo 11 landed on the Moon. The onboard computer had about 4 KB of RAM, and its software was written by a team led by Margaret Hamilton.",
    },
  },
  {
    id: "sysadmin", ...weekOf(lastWeekday(7, 5)), icon: "HardDrives",
    name: { es: "el Día del Administrador de Sistemas", en: "SysAdmin Day" },
    accent: ["#4cff9a", "#0f9d58"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["$ sudo", "uptime", "200 OK", "ping", "ssh", "> _"], scale: 1.1, alpha: 0.6, colors: ["#4cff9a", "#9bffc6"], colorsLight: ["#0f9d58", "#16b364"], count: 24 },
      { kind: "shapes", shapes: [["server", 1]], size: [26, 40], count: 8 },
    ],
    badge: { es: "Día del SysAdmin · gracias por el uptime", en: "SysAdmin Day · thanks for the uptime" },
    info: {
      es: "El último viernes de julio se da las gracias a quienes mantienen los servidores en pie, las copias al día y la wifi funcionando. Se celebra desde el año 2000.",
      en: "On the last Friday of July we thank the people who keep the servers up, the backups current and the wifi working. It has been celebrated since 2000.",
    },
  },
  {
    id: "primeraweb", ...weekOf(8, 6), icon: "Browser",
    name: { es: "el aniversario de la primera web", en: "the first website's anniversary" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["<html>", "<h1>", "<a href>", "info.cern.ch", "</>"], scale: 1.1, alpha: 0.6, colors: ["#4fc3f7", "#9fdcfb"], colorsLight: ["#1a7fc0", "#5aa9da"], count: 24 },
      { kind: "shapes", shapes: [["globe", 1], ["laptop", 1]], colors: ["#4fc3f7"], colorsLight: ["#1a7fc0"], size: [26, 40], count: 8 },
    ],
    badge: (date) => { const n = since(1991)(date); return { es: `La primera web cumple ${n} años`, en: `The first website turns ${n}` }; },
    info: {
      es: "El 6 de agosto de 1991, Tim Berners-Lee anunció la World Wide Web en un foro público de internet y la primera web, info.cern.ch, quedó abierta a todo el mundo. Aún se puede visitar.",
      en: "On 6 August 1991, Tim Berners-Lee announced the World Wide Web on a public internet forum, and the first website, info.cern.ch, was opened to everyone. You can still visit it.",
    },
  },
  {
    id: "linux", ...weekOf(8, 25), icon: "LinuxLogo",
    name: { es: "el cumpleaños de Linux", en: "Linux's birthday" },
    accent: ["#f5c542", "#a87b12"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["$ ls", "sudo", "grep", "~/", "> _", "chmod"], scale: 1.1, alpha: 0.55, colors: ["#f5c542", "#e8e8ee"], colorsLight: ["#a87b12", "#3a3a44"], count: 22 },
      { kind: "shapes", shapes: [["penguin", 1]], size: [28, 44], count: 8 },
    ],
    badge: (date) => { const n = since(1991)(date); return { es: `Linux cumple ${n} años`, en: `Linux turns ${n}` }; },
    info: {
      es: "El 25 de agosto de 1991, un estudiante finlandés de 21 años, Linus Torvalds, anunció en un foro que estaba haciendo un sistema operativo «solo por hobby». Hoy Linux mueve la mayoría de los servidores de internet y está debajo de Android.",
      en: "On 25 August 1991, a 21-year-old Finnish student, Linus Torvalds, announced on a forum that he was making an operating system \"just a hobby\". Today Linux runs most of the internet's servers and sits underneath Android.",
    },
  },
  {
    id: "google", ...weekOf(9, 4), icon: "MagnifyingGlass",
    name: { es: "el cumpleaños de Google", en: "Google's birthday" },
    accent: ["#5b9bff", "#2f74e8"],
    fx: [
      { kind: "confetti", colors: ["#4285f4", "#ea4335", "#fbbc05", "#34a853"], count: 40 },
      { kind: "shapes", shapes: [["magnifier", 1]], size: [26, 40], count: 6 },
    ],
    badge: (date) => { const n = since(1998)(date); return { es: `Google cumple ${n} años`, en: `Google turns ${n}` }; },
    info: {
      es: "Google se fundó oficialmente el 4 de septiembre de 1998, cuando Larry Page y Sergey Brin, estudiantes de Stanford, registraron la empresa. Sus primeras oficinas fueron un garaje alquilado.",
      en: "Google was officially founded on 4 September 1998, when Stanford students Larry Page and Sergey Brin incorporated the company. Its first office was a rented garage.",
    },
  },
  {
    id: "bug", ...weekOf(9, 9), icon: "Bug",
    name: { es: "el aniversario del primer bug", en: "the first computer bug's anniversary" },
    accent: ["#ff6b6b", "#d63a3a"],
    fx: [
      { kind: "shapes", shapes: [["bug", 1]], colors: ["#e63946", "#ff8c42", "#4cff9a", "#b57bff"], colorsLight: ["#d63a3a", "#f07020", "#16b364", "#8a4fe0"], size: [22, 36], count: 16 },
    ],
    badge: { es: "Día del primer bug de la historia", en: "Anniversary of the first computer bug" },
    info: {
      es: "El 9 de septiembre de 1947, el equipo del ordenador Harvard Mark II encontró una polilla atrapada en un relé y la pegó en el cuaderno con la nota «primer caso real de bug encontrado». Grace Hopper popularizó la historia.",
      en: "On 9 September 1947, the team running the Harvard Mark II computer found a moth stuck in a relay and taped it into the logbook with the note \"first actual case of bug being found\". Grace Hopper made the story famous.",
    },
    stamp: { es: "Bug encontrado", en: "Bug found" },
  },
  {
    id: "softwarelibre", ...weekOf(nthWeekday(9, 6, 3)), icon: "LockOpen",
    name: { es: "el Día del Software Libre", en: "Software Freedom Day" },
    accent: ["#4cff9a", "#0f9d58"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["GPL", "MIT", "git", "fork", "{ }", "</>"], scale: 1.1, alpha: 0.55, colors: ["#4cff9a", "#9bffc6"], colorsLight: ["#0f9d58", "#16b364"], count: 22 },
      { kind: "shapes", shapes: [["unlock", 2], ["penguin", 1], ["heart", 1]], colors: ["#4cff9a", "#ff5c8a"], colorsLight: ["#16b364", "#e83a6c"], size: [26, 40], count: 10 },
    ],
    badge: { es: "Día del Software Libre", en: "Software Freedom Day" },
    info: {
      es: "El tercer sábado de septiembre se celebra el software libre: programas que cualquiera puede usar, estudiar, modificar y compartir, como Linux, Firefox o VLC. Se celebra desde 2004.",
      en: "On the third Saturday of September we celebrate free software: programs anyone can use, study, change and share, like Linux, Firefox or VLC. It has been celebrated since 2004.",
    },
  },
  {
    id: "adalovelace", ...weekOf(nthWeekday(10, 2, 2)), icon: "Gear",
    name: { es: "el Día de Ada Lovelace", en: "Ada Lovelace Day" },
    accent: ["#c9a2ff", "#8a4fe0"],
    fx: [
      { kind: "shapes", shapes: [["gear", 2], ["flask", 1]], colors: ["#c9a2ff", "#c9a23a"], colorsLight: ["#8a4fe0", "#a87b12"], size: [26, 42], count: 14 },
    ],
    badge: { es: "Día de Ada Lovelace", en: "Ada Lovelace Day" },
    info: {
      es: "Ada Lovelace escribió en 1843 el primer algoritmo pensado para una máquina, la máquina analítica de Charles Babbage, por lo que se la considera la primera programadora. Su día, el segundo martes de octubre, celebra a las mujeres en ciencia y tecnología.",
      en: "In 1843 Ada Lovelace wrote the first algorithm intended for a machine, Charles Babbage's Analytical Engine, which is why she's considered the first programmer. Her day, the second Tuesday of October, celebrates women in science and technology.",
    },
  },
  {
    id: "arpanet", ...weekOf(10, 29), icon: "ShareNetwork",
    name: { es: "el aniversario del primer mensaje de internet", en: "the anniversary of the first internet message" },
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["LO", "LOGIN", "L", "O", "G", "I", "N"], scale: 1.4, alpha: 0.6, colors: ["#4fc3f7", "#e8e8ee"], colorsLight: ["#1a7fc0", "#3a3a44"], count: 28 },
    ],
    badge: (date) => { const n = since(1969)(date); return { es: `Internet empezó con un «LO» hace ${n} años`, en: `The internet began with “LO” ${n} years ago` }; },
    info: {
      es: "El 29 de octubre de 1969 se envió el primer mensaje entre dos ordenadores de ARPANET, la red que dio origen a internet. Querían escribir «LOGIN», pero el sistema se colgó tras la «LO».",
      en: "On 29 October 1969 the first message was sent between two computers on ARPANET, the network that became the internet. They meant to type \"LOGIN\", but the system crashed after \"LO\".",
    },
  },
  {
    id: "seguridad", ...weekOf(11, 30), icon: "Lock",
    name: { es: "el Día de la Seguridad Informática", en: "Computer Security Day" },
    accent: ["#ff6b3d", "#d9480f"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, chars: "•*#01", scale: 1.4, alpha: 0.5, colors: ["#ff6b3d", "#ffb08a"], colorsLight: ["#d9480f", "#f08a5d"], count: 26 },
      { kind: "shapes", shapes: [["lock", 2], ["shield", 1]], colors: ["#ff6b3d", "#f5c542"], colorsLight: ["#d9480f", "#e0a800"], size: [26, 40], count: 10 },
    ],
    badge: { es: "Día de la Seguridad Informática", en: "Computer Security Day" },
    info: {
      es: "Se celebra desde 1988, el año del gusano Morris, uno de los primeros que se propagaron por internet. Buen día para activar la verificación en dos pasos y cambiar esa contraseña que usas en todas partes.",
      en: "It has been held since 1988, the year of the Morris worm, one of the first to spread across the internet. A good day to turn on two-step verification and change that password you use everywhere.",
    },
    stamp: { es: "Clasificado", en: "Classified" },
  },
  {
    id: "hopper", ...weekOf(12, 9), icon: "Terminal",
    name: { es: "el cumpleaños de Grace Hopper", en: "Grace Hopper's birthday" },
    accent: ["#5b9bff", "#2f74e8"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, words: ["COBOL", "MOVE", "ADD", "PERFORM", "DISPLAY"], scale: 1.1, alpha: 0.55, colors: ["#5b9bff", "#9fc3ff"], colorsLight: ["#2f74e8", "#5a8fd8"], count: 22 },
      { kind: "shapes", shapes: [["bug", 1]], size: [22, 34], count: 6 },
    ],
    badge: (date) => { const n = since(1906)(date); return { es: `Grace Hopper nació hace ${n} años`, en: `Grace Hopper was born ${n} years ago` }; },
    info: {
      es: "Grace Hopper nació el 9 de diciembre de 1906. Fue almirante de la Marina de EE. UU. y pionera de la programación: creó uno de los primeros compiladores y su trabajo dio origen a COBOL, un lenguaje que aún mueve muchos bancos.",
      en: "Grace Hopper was born on 9 December 1906. She was a US Navy rear admiral and a programming pioneer: she created one of the first compilers, and her work led to COBOL, a language many banks still run on.",
    },
  },

  // ---- grandes eventos con fechas concretas (más relevantes que la estación)
  {
    id: "ces", match: dated({ 2027: ["01-06", "01-09"] }), icon: "Cpu",
    accent: ["#5b9bff", "#2f74e8"],
    fx: [
      { kind: "shapes", shapes: [["chip", 2], ["phone", 1], ["laptop", 1]], colors: ["#4fc3f7", "#5b9bff", "#4cff9a"], colorsLight: ["#1a7fc0", "#2f74e8", "#16b364"], size: [26, 42], count: 14 },
    ],
    badge: { es: "Semana del CES en Las Vegas", en: "CES week in Las Vegas" },
    info: {
      es: "La gran feria de electrónica de consumo, que se celebra desde 1967 y cada enero en Las Vegas. Allí se presentan las teles, portátiles, coches y aparatos que llegarán ese año.",
      en: "The big consumer electronics show, held since 1967 and every January in Las Vegas. It's where the TVs, laptops, cars and gadgets coming that year are unveiled.",
    },
  },
  {
    id: "mwc", match: dated({ 2027: ["03-01", "03-04"] }), icon: "DeviceMobile",
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      { kind: "shapes", shapes: [["phone", 2], ["wifi", 1], ["chip", 1]], colors: ["#4fc3f7", "#ff5c8a", "#4cff9a"], colorsLight: ["#1a7fc0", "#e83a6c", "#16b364"], size: [26, 42], count: 14 },
    ],
    badge: { es: "Mobile World Congress en Barcelona", en: "Mobile World Congress in Barcelona" },
    info: {
      es: "El Mobile World Congress reúne cada año en Barcelona a las grandes marcas de móviles y telecomunicaciones. Se celebra en la ciudad desde 2006.",
      en: "Mobile World Congress brings together the big mobile and telecom companies in Barcelona every year. It has been held in the city since 2006.",
    },
  },
  {
    id: "mundial2030", match: dated({ 2030: ["06-08", "07-21"] }), icon: "SoccerBall",
    accent: ["#ff4d4d", "#cc2e2e"],
    fx: [
      { kind: "confetti", colors: ["#e63946", "#f5c542"], count: 35 },
      { kind: "shapes", shapes: [["football", 3], ["trophy", 1]], size: [24, 38], count: 12 },
    ],
    badge: { es: "Mundial 2030 · esta vez también en casa", en: "World Cup 2030 · partly at home this time" },
    info: {
      es: "El Mundial 2030 se juega en España, Portugal y Marruecos, y los tres primeros partidos en Uruguay, Argentina y Paraguay. Es por el centenario: el primer Mundial se jugó en Uruguay en 1930.",
      en: "The 2030 World Cup is hosted by Spain, Portugal and Morocco, with the first three games in Uruguay, Argentina and Paraguay. It's for the centenary: the first World Cup was played in Uruguay in 1930.",
    },
    stamp: { es: "Fuera de juego", en: "Offside" },
  },
  {
    id: "eurocopa", match: dated({ 2028: ["06-09", "07-09"] }), icon: "SoccerBall",
    accent: ["#ff4d4d", "#cc2e2e"],
    fx: [
      { kind: "confetti", colors: ["#e63946", "#f5c542"], count: 35 },
      { kind: "shapes", shapes: [["football", 3], ["trophy", 1]], size: [24, 38], count: 12 },
    ],
    badge: { es: "Eurocopa 2028", en: "Euro 2028" },
    info: {
      es: "La Eurocopa 2028 se juega en el Reino Unido e Irlanda. España llega como la selección con más títulos: 1964, 2008, 2012 y 2024.",
      en: "Euro 2028 is hosted by the United Kingdom and Ireland. Spain arrives as the team with the most titles: 1964, 2008, 2012 and 2024.",
    },
    stamp: { es: "Fuera de juego", en: "Offside" },
  },
  {
    id: "mundialfemenino", match: dated({ 2027: ["06-24", "07-25"] }), icon: "SoccerBall",
    accent: ["#ff4d4d", "#cc2e2e"],
    fx: [
      { kind: "confetti", colors: ["#e63946", "#f5c542"], count: 35 },
      { kind: "shapes", shapes: [["football", 3], ["trophy", 1]], size: [24, 38], count: 12 },
    ],
    badge: { es: "Mundial femenino 2027", en: "Women's World Cup 2027" },
    info: {
      es: "El Mundial femenino 2027 se juega en Brasil, el primero en Sudamérica. España defiende el título que ganó en 2023 en Sídney.",
      en: "The 2027 Women's World Cup is played in Brazil, the first one in South America. Spain defends the title it won in Sydney in 2023.",
    },
    stamp: { es: "Fuera de juego", en: "Offside" },
  },
  {
    id: "olimpiadas", match: dated({ 2028: ["07-14", "07-30"] }), icon: "Medal",
    accent: ["#f5c542", "#a87b12"],
    fx: [
      { kind: "confetti", colors: ["#2f74e8", "#f5c542", "#1a1a1f", "#2ecc71", "#e63946"], colorsLight: ["#2f74e8", "#f5c542", "#2ecc71", "#e63946"], count: 30 },
      { kind: "shapes", shapes: [["medal", 1]], colors: ["#f5c542", "#f5c542", "#c9ccd3", "#cd7f32"], size: [26, 40], count: 12 },
    ],
    badge: { es: "Juegos Olímpicos de Los Ángeles 2028", en: "LA 2028 Olympic Games" },
    info: {
      es: "Los Juegos Olímpicos de 2028 se celebran en Los Ángeles, que ya los organizó en 1932 y 1984. Estrenan deportes como el cricket, el flag football y el lacrosse.",
      en: "The 2028 Olympic Games are held in Los Angeles, which already hosted them in 1932 and 1984. New sports include cricket, flag football and lacrosse.",
    },
    stamp: { es: "Récord", en: "Record" },
  },
  {
    id: "olimpiadasinvierno", match: dated({ 2030: ["02-01", "02-17"] }), icon: "Medal",
    accent: ["#7cc4ff", "#2b72c4"],
    fx: [
      { kind: "snow", colors: ["#ffffff", "#cfe6ff"], colorsLight: ["#a9bcd4", "#8fb3dd"], count: 35 },
      { kind: "shapes", shapes: [["medal", 1], ["flake", 1]], colors: ["#f5c542", "#c9ccd3", "#cd7f32"], size: [24, 38], count: 12 },
    ],
    badge: { es: "Juegos Olímpicos de Invierno 2030", en: "2030 Winter Olympics" },
    info: {
      es: "Los Juegos Olímpicos de Invierno de 2030 se celebran en los Alpes franceses: esquí, snowboard, patinaje y hockey sobre hielo durante dos semanas y media.",
      en: "The 2030 Winter Olympics take place in the French Alps: skiing, snowboarding, skating and ice hockey for two and a half weeks.",
    },
    stamp: { es: "Récord", en: "Record" },
  },
  {
    id: "festivalcine", match: dated({ 2027: ["02-26", "03-07"] }), icon: "FilmSlate",
    accent: ["#ff6b3d", "#ec5a2b"],
    fx: [
      { kind: "stars", colors: ["#fff3c4", "#ffffff"], colorsLight: ["#c9a23a", "#9c7414"], count: 40 },
      { kind: "shapes", shapes: [["clapper", 2], ["star", 1]], size: [24, 38], count: 10 },
    ],
    badge: { es: "Festival de Cine de Málaga", en: "Málaga Film Festival" },
    info: {
      es: "El Festival de Málaga, dedicado al cine en español, se celebra desde 1998. Durante diez días hay estrenos, alfombra roja en el centro y su premio principal, la Biznaga de Oro.",
      en: "The Málaga Film Festival, devoted to Spanish-language cinema, has been held since 1998. For ten days there are premieres, a red carpet in the city centre and its top award, the Golden Biznaga.",
    },
    stamp: { es: "Caso de película", en: "Movie case" },
  },
  {
    id: "gamescom", match: dated({ 2027: ["08-25", "08-29"] }), icon: "GameController",
    accent: ["#4fc3f7", "#1a7fc0"],
    fx: [
      // Piezas de bloques cayendo rectas (como en el Orgullo Friki) y mandos.
      { kind: "shapes", shapes: [["block", 1]], colors: ["#4fc3f7", "#ff5c8a", "#4cff9a", "#f5c542", "#b06bff", "#ff8c42"], colorsLight: ["#1e9bd7", "#e83a6c", "#16b364", "#e0a800", "#8a4fe0", "#f07020"], size: [36, 56], speed: [35, 70], sway: 0, wobble: 0, count: 12 },
      { kind: "shapes", shapes: [["gamepad", 2], ["coin", 1], ["pixelheart", 1]], colors: ["#3a3a44", "#4f5bd5", "#2a2a30"], colorsLight: ["#3a3a44", "#4f5bd5"], size: [24, 38], count: 10 },
    ],
    badge: { es: "Semana de la Gamescom", en: "Gamescom week" },
    info: {
      es: "La gran feria de videojuegos de Europa, que se celebra cada agosto en Colonia (Alemania) desde 2009. Las grandes compañías la aprovechan para anunciar juegos y se puede probar lo que aún no ha salido.",
      en: "Europe's biggest video game fair, held every August in Cologne, Germany, since 2009. The big studios use it to announce games, and you can try titles that aren't out yet.",
    },
    stamp: { es: "Pulsa start", en: "Press start" },
  },
  {
    id: "semananegra", match: semanaNegra, icon: "MagnifyingGlass",
    accent: ["#e8b04a", "#9a6512"],
    fx: [
      { kind: "glyphs", serif: true, chars: "abcdefghijklmnñopqrstuvwxyz¿?¡!«»", colors: ["#9b9ba4", "#e8b04a"], colorsLight: ["#595964", "#9a6512"], count: 26 },
      { kind: "shapes", shapes: [["magnifier", 2], ["fedora", 2]], size: [24, 38], count: 10 },
    ],
    badge: { es: "Semana Negra de Gijón · temporada de novela negra", en: "Gijón Black Week · crime fiction season" },
    info: {
      es: "Festival de novela negra que se celebra cada julio en Gijón desde 1988. Mezcla presentaciones de libros, charlas y verbena junto a la playa, y entrega el Premio Hammett a la mejor novela negra en español. La novela negra es una de mis aficiones.",
      en: "A crime fiction festival held every July in Gijón since 1988. It mixes book launches, talks and a seaside fair, and awards the Hammett Prize for the best crime novel in Spanish. Crime fiction is one of my favourite things.",
    },
    stamp: { es: "Semana negra", en: "Black week" },
  },
  {
    id: "adventofcode", match: inRange(1201, 1212), icon: "Star",
    accent: ["#f5d142", "#9c7a00"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, chars: "*", scale: 1.8, alpha: 0.8, colors: ["#f5d142", "#ffe98a"], colorsLight: ["#b8930a", "#d9b42a"], count: 30 },
      { kind: "glyphs", mono: true, chars: "{}[]()<>=;", scale: 1.4, alpha: 0.6, colors: ["#2ecc71", "#7ee0a3"], colorsLight: ["#138a48", "#2ecc71"], count: 22 },
      { kind: "shapes", shapes: [["star", 1], ["tree", 1]], size: [22, 34], count: 8 },
    ],
    badge: { es: "Advent of Code · un puzzle al día hasta el 12", en: "Advent of Code · one puzzle a day until the 12th" },
    info: {
      es: "Un calendario de adviento para programadores creado por Eric Wastl en 2015: cada día se desbloquea un puzzle de código con dos partes, y cada parte resuelta da una estrella. Desde 2025 son doce días.",
      en: "An advent calendar for programmers created by Eric Wastl in 2015: a two-part coding puzzle unlocks every day, and each part you solve earns a star. Since 2025 it runs for twelve days.",
    },
    stamp: { es: "Puzzle resuelto", en: "Puzzle solved" },
  },

  // ---- periodos
  {
    id: "navidad", match: inRange(1220, 106), icon: "TreeEvergreen",
    accent: ["#ff4d4d", "#cc2e2e"],
    fx: [
      { kind: "snow", colors: ["#ffffff", "#e8f4ff"], colorsLight: ["#b9c6d6", "#c9d6e6"], count: 70 },
      { kind: "shapes", shapes: [["cane", 2], ["hat", 2], ["tree", 2], ["gift", 1], ["star", 1], ["flake", 2]], count: 16 },
    ],
    badge: { es: "Felices fiestas", en: "Happy holidays" },
    info: {
      es: "Del 20 de diciembre al 6 de enero. En Málaga las fiestas se notan sobre todo en la calle Larios, con su espectáculo de luces y música que llena el centro cada tarde.",
      en: "From December 20th to January 6th. In Málaga you feel the holidays most on Calle Larios, with its light and music show that packs the city centre every evening.",
    },
    stamp: { es: "Caso navideño", en: "Holiday case" },
  },
  {
    id: "carnaval", match: carnival, icon: "MaskHappy",
    accent: ["#b06bff", "#8a3ff0"],
    fx: [
      { kind: "confetti", colors: ["#ff5c8a", "#f5c542", "#4fc3f7", "#4cff9a", "#b06bff"], count: 50 },
      { kind: "shapes", shapes: [["mask", 1]], colors: ["#b06bff", "#ff5c8a", "#f5c542", "#4fc3f7"], size: [30, 46], count: 10 },
    ],
    badge: { es: "¡Es Carnaval!", en: "It's Carnival!" },
    info: {
      es: "El Carnaval de Málaga dura una semana y media entre febrero y marzo. Tiene concurso de murgas y comparsas en el Teatro Cervantes, disfraces por las calles y termina con el Entierro del Boquerón.",
      en: "Málaga's Carnival lasts a week and a half between February and March. It has a contest of satirical singing groups at the Teatro Cervantes, costumes in the streets, and ends with the Burial of the Anchovy.",
    },
    stamp: { es: "Caso disfrazado", en: "Undercover case" },
  },
  {
    id: "feria", match: feria, icon: "Fan",
    accent: ["#ff4f6d", "#d93250"],
    fx: [
      { kind: "confetti", colors: ["#ff4f6d", "#ffffff", "#f5c542", "#2ecc71"], colorsLight: ["#ff4f6d", "#f5c542", "#2ecc71", "#4fc3f7"], count: 40 },
      { kind: "shapes", shapes: [["lantern", 2], ["fan", 1]], colors: ["#ff4f6d", "#2ecc71", "#f5c542", "#4fc3f7"], size: [26, 42], count: 12 },
    ],
    badge: { es: "¡Feria de Málaga!", en: "Málaga Fair!" },
    info: {
      es: "Una semana de fiesta en agosto: casetas, flamenco, farolillos y abanicos por todo Málaga. Recuerda la entrada de los Reyes Católicos en la ciudad el 19 de agosto de 1487. De día se celebra en el centro y de noche en el recinto de Cortijo de Torres.",
      en: "A week-long party in August: fair booths, flamenco, paper lanterns and fans all over Málaga. It marks the entry of the Catholic Monarchs into the city on 19 August 1487. By day it's in the city centre, and by night at the Cortijo de Torres fairground.",
    },
  },
  {
    id: "halloween", match: inRange(1024, 1031), icon: "Ghost",
    accent: ["#ff7a1a", "#d9600a"],
    fx: [
      { kind: "bats", colors: ["#9a7bc4", "#6e5596"], colorsLight: ["#2a2233", "#3d3347"], count: 7 },
      { kind: "shapes", shapes: [["pumpkin", 2], ["ghost", 2]], size: [26, 42], count: 12 },
    ],
    badge: { es: "Semana de Halloween", en: "Halloween week" },
    info: {
      es: "La noche del 31 de octubre viene de una antigua fiesta celta, Samhain, que marcaba el final de la cosecha. A España llegó sobre todo por el cine y las series estadounidenses, y hoy hay calabazas, disfraces y truco o trato.",
      en: "The night of October 31st comes from an ancient Celtic festival, Samhain, which marked the end of the harvest. It reached Spain mostly through American films and TV, and today there are pumpkins, costumes and trick-or-treating.",
    },
    stamp: { es: "Caso paranormal", en: "Paranormal case" },
  },
  {
    id: "semanaespacio", match: inRange(1004, 1010), icon: "Planet",
    accent: ["#b57bff", "#7c3fe0"],
    fx: [
      { kind: "stars", colors: ["#ffffff", "#fff3c4", "#c9a2ff"], colorsLight: ["#9c7414", "#5a6270", "#7c3fe0"], count: 60 },
      { kind: "shapes", shapes: [["rocket", 1], ["planet", 2]], colors: ["#ff8c42", "#4fc3f7", "#b57bff"], size: [28, 44], count: 8 },
    ],
    badge: { es: "Semana Mundial del Espacio", en: "World Space Week" },
    info: {
      es: "Del 4 al 10 de octubre la ONU celebra la Semana Mundial del Espacio. Las fechas recuerdan el lanzamiento del Sputnik 1, el primer satélite artificial, el 4 de octubre de 1957, y la entrada en vigor del Tratado del Espacio Exterior, el 10 de octubre de 1967.",
      en: "From October 4th to 10th the UN celebrates World Space Week. The dates mark the launch of Sputnik 1, the first artificial satellite, on 4 October 1957, and the Outer Space Treaty coming into force on 10 October 1967.",
    },
  },
  {
    id: "hacktoberfest", match: inRange(1001, 1031), icon: "GitPullRequest",
    accent: ["#b06bff", "#7c3fe0"],
    fx: [
      { kind: "glyphs", mono: true, bold: true, chars: "{}<>/;=()[]+-", scale: 1.7, alpha: 0.7, colors: ["#b06bff", "#ff8ae2", "#7cc4ff"], colorsLight: ["#7c3fe0", "#d63a9a", "#2b72c4"], count: 45 },
      { kind: "shapes", shapes: [["pixelheart", 1], ["coin", 1]], size: [18, 26], count: 6 },
    ],
    badge: { es: "Hacktoberfest · el mes del open source", en: "Hacktoberfest · open source month" },
    info: {
      es: "Durante octubre, desarrolladores de todo el mundo contribuyen a proyectos de código abierto enviando pull requests. Lo organiza DigitalOcean desde 2014.",
      en: "Throughout October, developers all over the world contribute to open source projects by sending pull requests. DigitalOcean has organised it since 2014.",
    },
    stamp: { es: "PR aceptada", en: "PR merged" },
  },
];

export const SEASONS = [
  {
    id: "primavera", match: inRange(320, 620), icon: "Flower",
    accent: ["#ff7a9a", "#d6456b"],
    fx: [
      { kind: "petals", colors: ["#ffc2d4", "#ffffff", "#ff9bb8"], colorsLight: ["#ff9bb8", "#f7c6d4", "#e86a8f"], count: 14 },
      { kind: "shapes", shapes: [["flower", 3], ["butterfly", 1]], colors: ["#ff9bb8", "#ffffff", "#c9a2ff", "#ffb347"], colorsLight: ["#ff7a9a", "#c9a2ff", "#ffb347"], count: 12 },
    ],
    badge: { es: "Primavera", en: "Spring" },
  },
  {
    id: "verano", match: inRange(621, 922), icon: "Sun",
    accent: ["#2ed3c6", "#0d8f86"],
    fx: [
      { kind: "bubbles", colors: ["#7ff0e6", "#ffd27a"], colorsLight: ["#2ab3a9", "#e0a83a"], count: 14 },
      { kind: "shapes", shapes: [["sun", 1], ["sardine", 2], ["ball", 1]], size: [26, 42], count: 10 },
    ],
    badge: { es: "Verano en la Costa del Sol", en: "Summer on the Costa del Sol" },
  },
  {
    id: "otono", match: inRange(923, 1219), icon: "Leaf",
    accent: ["#ff8c42", "#cc5f14"],
    fx: [
      { kind: "leaves", colors: ["#ff8c42", "#d9661a", "#f5c542", "#a0522d"], count: 14 },
      { kind: "shapes", shapes: [["maple", 3], ["chestnut", 1]], count: 12 },
    ],
    badge: { es: "Otoño", en: "Autumn" },
  },
  {
    id: "invierno", match: inRange(107, 319), icon: "Snowflake",
    accent: ["#7cc4ff", "#2b72c4"],
    fx: [
      { kind: "snow", colors: ["#ffffff", "#cfe6ff"], colorsLight: ["#a9bcd4", "#8fb3dd"], count: 25 },
      { kind: "shapes", shapes: [["flake", 3], ["crystal", 2], ["icicle", 1]], size: [22, 40], count: 16 },
    ],
    badge: { es: "En Málaga no nieva, pero aquí sí", en: "It never snows in Málaga. Here it does." },
    info: {
      es: "Málaga tiene uno de los inviernos más suaves de Europa: rara vez baja de 10 °C de día y hay sol casi siempre. Así que la nieve la ponemos aquí.",
      en: "Málaga has one of the mildest winters in Europe: daytime temperatures rarely drop below 10 °C and it's sunny most of the time. So the snow happens here instead.",
    },
  },
];

export const ALL = [...EVENTS, ...SEASONS];

function closest(date, part) {
  const gap = (e) => Math.abs(e.day(date.getFullYear()) - date);
  return EVENTS.filter((e) => weekPart(e, date) === part).sort((a, b) => gap(a) - gap(b))[0];
}

export function themeFor(date) {
  return EVENTS.find((e) => e.match(date))
    // Resto de la semana de un día señalado: antes los que vienen que los que ya pasaron,
    // y entre varios, el más cercano.
    || closest(date, "before") || closest(date, "after")
    || SEASONS.find((s) => s.match(date)) || SEASONS[0];
}

// Textos del resto de la semana: "Este jueves es el Día del Orgullo Friki" antes,
// "El martes fue el Día de π" después (y entonces la explicación de siempre).
function around(theme, date, part) {
  const day = theme.day(date.getFullYear());
  const fmt = (lang, opts) => new Intl.DateTimeFormat(lang, opts).format(day);
  const wd = { es: fmt("es-ES", { weekday: "long" }), en: fmt("en-GB", { weekday: "long" }) };
  const full = {
    es: fmt("es-ES", { weekday: "long", day: "numeric", month: "long" }).replace(",", ""),
    en: fmt("en-GB", { weekday: "long", day: "numeric", month: "long" }),
  };
  const { es, en } = theme.name;
  const En = en[0].toUpperCase() + en.slice(1);
  if (part === "after") {
    const yesterday = addDays(day, 1).getTime() === date.getTime();
    return {
      ...theme,
      badge: yesterday
        ? { es: `Ayer fue ${es}`, en: `Yesterday was ${en}` }
        : { es: `El ${wd.es} fue ${es}`, en: `${wd.en} was ${en}` },
      info: {
        es: `Fue el ${full.es}. ${theme.info?.es ?? ""}`.trim(),
        en: `It was on ${full.en}. ${theme.info?.en ?? ""}`.trim(),
      },
    };
  }
  const tomorrow = addDays(date, 1).getTime() === day.getTime();
  return {
    ...theme,
    badge: tomorrow
      ? { es: `Mañana es ${es}`, en: `Tomorrow is ${en}` }
      : { es: `Este ${wd.es} es ${es}`, en: `This ${wd.en} is ${en}` },
    info: {
      es: `Esta semana se celebra ${es}: será el ${full.es}.`,
      en: `${En} is this week, on ${full.en}.`,
    },
  };
}

// Tema activo, con prueba manual por URL: ?tema=<id> o ?fecha=AAAA-MM-DD
export function currentTheme(now = new Date()) {
  let date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let forced;
  try {
    const q = new URLSearchParams(window.location.search);
    forced = ALL.find((t) => t.id === q.get("tema"));
    const f = q.get("fecha")?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (f) date = ymd(+f[1], +f[2], +f[3]);
  } catch { /* sin window */ }
  let theme = forced || themeFor(date);
  const part = weekPart(theme, date);
  if (part) theme = around(theme, date, part);
  // Campos que dependen de la fecha (p. ej. el año en Nochevieja).
  const at = (v) => (typeof v === "function" ? v(date) : v);
  return { ...theme, fx: at(theme.fx), badge: at(theme.badge) };
}
