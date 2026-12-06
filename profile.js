export const profilePages = [
  {
    id: 'sobre-mi',
    name: 'Sobre mí',
    description: 'Conoce a Josué Urrego López, la persona detrás de Ticonsky.',
    intro: [
      'Hola, soy Josué Urrego López. En internet me encuentras como Ticonsky. Tengo 22 años, vivo en Bogotá, Colombia, y estudio en la Universidad Distrital Francisco José de Caldas. Estoy cursando mi último año (ojalá).',
      'Me encanta la ingeniería de datos. Me interesa entender qué pasa desde que un dato sale de su fuente hasta que alguien puede usarlo para responder una pregunta. Construir proyectos es mi forma favorita de explorar ese recorrido y poner a prueba lo que aprendo.',
      'En mi tiempo libre me gusta levantar pesas. Lo que disfruto del powerlifting es que cada sesión me da algo concreto en qué trabajar, desde mejorar la técnica hasta sumar un poco de peso a la barra.',
      'Mis dos mascotas también tienen su lugar aquí. Palo aka MAO es el gato atigrado que duerme junto a mi nombre. Ticon aka Triton es el border collie que descansa en la esquina y cuenta curiosidades de mis proyectos.',
      'Bienvenido a mi espacio en internet. Aquí comparto mis proyectos, las decisiones que tomé y lo que aprendí en el camino. Quiero dedicarle también un espacio a mis reflexiones sobre la industria tecnológica, desde las herramientas que usamos hasta las decisiones que toman forma cuando construimos con ellas.',
    ],
  },
  {
    id: 'certificaciones',
    name: 'Certificaciones',
  },
  {
    id: 'conversemos',
    name: 'Conversemos',
    description: 'Información de contacto',
  },
];

export const contactLinks = [
  { label: '+57 318 447 6304', href: 'tel:+573184476304' },
  { label: 'GitHub · PL-Ticonsky', href: 'https://github.com/PL-Ticonsky' },
  { label: 'LinkedIn · ticonsky', href: 'https://www.linkedin.com/in/ticonsky/' },
];

// Cada credencial admite title, issuer, date, hours, description y preview.
// type puede ser 'course' u 'official'.
export const credentials = [
  {
    type: 'course',
    title: 'Fundamentos de Bases de Datos y SQL',
    issuer: 'Platzi',
    date: '13 de septiembre de 2026',
    hours: 12,
    preview: 'assets/certifications/fundamentos-bbdd-sql.jpg',
  },
  {
    type: 'course',
    title: 'Python Intermedio para Entornos Virtuales y PEP8',
    issuer: 'Platzi',
    date: '17 de enero de 2026',
    hours: 14,
    preview: 'assets/certifications/python-entornos-virtuales.jpg',
  },
  {
    type: 'course',
    title: 'Fundamentos de Python',
    issuer: 'Platzi',
    date: '2 de enero de 2026',
    hours: 16,
    preview: 'assets/certifications/fundamentos-python.jpg',
  },
];
