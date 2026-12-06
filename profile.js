export const profilePages = [
  {
    id: 'sobre-mi',
    name: 'Sobre mí',
    description: 'Conoce a Josué Urrego López, la persona detrás de Ticonsky.',
    intro: [
      'Hola, soy Josué Urrego López. En internet me encuentras como Ticonsky. Tengo 22 años, vivo en Bogotá, Colombia, y estudio en la Universidad Distrital Francisco José de Caldas. Estoy cursando mi último año (ojalá).',
      'Me encanta la ingeniería de datos. Me interesa entender qué pasa desde que un dato sale de su fuente hasta que alguien puede usarlo para responder una pregunta. Construir proyectos es mi forma favorita de explorar ese recorrido y poner a prueba lo que aprendo.',
      'En mi tiempo libre me gusta levantar pesas. Lo que disfruto del powerlifting es que cada sesión me da algo concreto en qué trabajar, desde mejorar la técnica hasta sumar un poco de peso a la barra.',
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

export const aboutStories = [
  {
    src: 'assets/about/josue-parque.webp',
    alt: 'Josué de pie con chaqueta oscura entre árboles',
    caption: 'Ticonsky al aire libre',
  },
  {
    title: 'Este es Palo',
    description: 'Palo aka MAO es mi gato atigrado de patas blancas. En la foto salió con una mirada muy seria. Su versión en píxeles prefiere dormir junto a mi nombre.',
    src: 'assets/about/palo.webp',
    alt: 'Primer plano en blanco y negro de Palo, un gato atigrado',
    caption: 'Palo aka MAO',
  },
  {
    title: 'Este es Triton',
    description: 'Ticon aka Triton es mi border collie. En esta foto se acercó tanto a la cámara que su nariz se quedó con medio encuadre. Si pulsas su versión en píxeles, te cuenta curiosidades de mis proyectos.',
    src: 'assets/about/ticon.webp',
    alt: 'Primer plano de Triton, un border collie negro y blanco',
    caption: 'Ticon aka Triton',
  },
  {
    description: 'Bienvenido a mi espacio en internet. Aquí comparto mis proyectos, las decisiones que tomé y lo que aprendí en el camino. También quiero escribir sobre la industria tecnológica y las decisiones que tomamos al construir con sus herramientas.',
    src: 'assets/about/josue-retrato.webp',
    alt: 'Josué sentado en un banco y mirando hacia la izquierda',
    caption: 'Josué',
  },
];

export const contactLinks = [
  { label: 'contact@ticonsky.dev', href: 'mailto:contact@ticonsky.dev' },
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
