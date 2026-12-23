import { Lang } from './texts';

export type Localized = Record<Lang, string>;
export type ProjectId = 'kura' | 'ohara' | 'cowmap' | 'zonafit';

export interface Project {
  id: ProjectId;
  name: string;
  isPublic: boolean;
  tech: string[];
  summary: Localized;
  what: Localized;
  how: Localized;
  /** Lo cuenta Borja. Mientras no exista, el apartado no se muestra. */
  learned?: Localized;
}

export interface Job {
  company: string;
  period: Localized;
  role: Localized;
  description?: Localized;
}

export interface Study {
  name: Localized;
  center: string;
  period: Localized;
}

export interface SkillGroup {
  name: Localized;
  items: string[];
}

export const GITHUB_USER = 'BorjaChaconAlvarez';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
export const LINKEDIN_URL = 'https://www.linkedin.com/in/borjachaconalvarez/';
export const CV_FILE = 'cv/CVBorjaChaconAlvarez.pdf';

export const PROJECTS: Project[] = [
  {
    id: 'kura',
    name: 'Kura',
    isPublic: false,
    tech: ['PWA', 'Docker', 'PostgreSQL'],
    summary: {
      es: 'Mi web para seguir manga, anime y videojuegos.',
      en: 'My web app to track manga, anime and video games.',
    },
    what: {
      es: 'Reúne en un solo sitio lo que leo, veo y juego. Se instala en el móvil como una aplicación más.',
      en: 'It brings together what I read, watch and play. You can install it on your phone like any other app.',
    },
    how: {
      es: 'Aplicación web instalable, con Docker y PostgreSQL. Pruebas automáticas y una especificación escrita antes de cada cambio.',
      en: 'Installable web app with Docker and PostgreSQL. Automated tests, and a written spec before every change.',
    },
  },
  {
    id: 'ohara',
    name: 'Ohara',
    isPublic: false,
    tech: ['Markdown', 'Claude Code', 'Obsidian'],
    summary: {
      es: 'Mi segundo cerebro, compartido con mi asistente de IA.',
      en: 'My second brain, shared with my AI assistant.',
    },
    what: {
      es: 'Una memoria común: lo que aprendo, los errores que resuelvo y las decisiones que tomo, siempre a mano.',
      en: 'A shared memory: what I learn, the bugs I solve and the decisions I make, always at hand.',
    },
    how: {
      es: 'Notas en Markdown enlazadas entre sí y guardadas en Git, que el asistente lee antes de cada tarea.',
      en: 'Linked Markdown notes stored in Git, which the assistant reads before every task.',
    },
  },
  {
    id: 'cowmap',
    name: 'CowMap',
    isPublic: true,
    tech: ['Java', 'Android', 'Google Maps', 'Firebase'],
    summary: {
      es: 'Aplicación Android con mapas y datos en la nube.',
      en: 'Android app with maps and cloud data.',
    },
    what: {
      es: 'Aplicación nativa para Android que trabaja sobre un mapa y guarda los datos en la nube.',
      en: 'Native Android app built around a map, with its data stored in the cloud.',
    },
    how: {
      es: 'Android nativo en Java, con Google Maps para el mapa y Firebase para los datos.',
      en: 'Native Android in Java, with Google Maps for the map and Firebase for the data.',
    },
  },
  {
    id: 'zonafit',
    name: 'ZonaFit',
    isPublic: true,
    tech: ['Java', 'JDBC', 'MySQL'],
    summary: {
      es: 'Aplicación de consola para gestionar los socios de un gimnasio.',
      en: 'Console app to manage the members of a gym.',
    },
    what: {
      es: 'Permite gestionar los socios de un gimnasio desde un menú de consola.',
      en: 'It manages the members of a gym from a console menu.',
    },
    how: {
      es: 'Java con acceso directo a MySQL mediante JDBC.',
      en: 'Java with direct access to MySQL through JDBC.',
    },
  },
];

export const JOBS: Job[] = [
  {
    company: 'Experience · Telefónica',
    period: {
      es: '2026 – hoy',
      en: '2026 – now',
    },
    role: {
      es: 'Full Stack Developer',
      en: 'Full Stack Developer',
    },
  },
  {
    company: 'Econocom',
    period: {
      es: '2025 – nov. 2026',
      en: '2025 – Nov 2026',
    },
    role: {
      es: 'Full Stack Developer',
      en: 'Full Stack Developer',
    },
    description: {
      es: 'APIs REST y microservicios con Java, Spring Boot y Spring Cloud. Mantenimiento en Angular y controles de seguridad en el desarrollo.',
      en: 'REST APIs and microservices with Java, Spring Boot and Spring Cloud. Angular maintenance and security checks during development.',
    },
  },
  {
    company: 'Zero Secure Networking',
    period: {
      es: '2024 – 2025',
      en: '2024 – 2025',
    },
    role: {
      es: 'Full Stack Developer',
      en: 'Full Stack Developer',
    },
    description: {
      es: 'Aplicaciones móviles con Flutter y Firebase, APIs REST con Spring Boot y webs adaptables.',
      en: 'Mobile apps with Flutter and Firebase, REST APIs with Spring Boot, and responsive websites.',
    },
  },
  {
    company: 'Capgemini',
    period: {
      es: '2023',
      en: '2023',
    },
    role: {
      es: 'Prácticas · Full Stack',
      en: 'Internship · Full Stack',
    },
    description: {
      es: 'Aplicaciones web con Bootstrap y APIs REST con Java y Spring Boot, en un equipo Scrum.',
      en: 'Web applications with Bootstrap and REST APIs with Java and Spring Boot, in a Scrum team.',
    },
  },
];

export const EDUCATION: Study[] = [
  {
    name: {
      es: 'Grado en Ingeniería Informática',
      en: 'Degree in Computer Engineering',
    },
    center: 'UOC',
    period: {
      es: '2024 – hoy',
      en: '2024 – now',
    },
  },
  {
    name: {
      es: 'Especialización en Ciberseguridad',
      en: 'Specialization in Cybersecurity',
    },
    center: 'CIDEAD',
    period: {
      es: '2023 – 2024',
      en: '2023 – 2024',
    },
  },
  {
    name: {
      es: 'Desarrollo de Aplicaciones Multiplataforma (DAM)',
      en: 'Multiplatform Application Development (DAM)',
    },
    center: 'CIFP La Laboral',
    period: {
      es: '2021 – 2023',
      en: '2021 – 2023',
    },
  },
];

export const SKILLS: SkillGroup[] = [
  {
    name: {
      es: 'Backend',
      en: 'Backend',
    },
    items: ['Java', 'Spring Boot', 'Spring Cloud', 'JPA', 'MyBatis', 'OpenAPI', 'OAuth 2.0', 'JWT'],
  },
  {
    name: {
      es: 'Frontend',
      en: 'Frontend',
    },
    items: ['Angular', 'TypeScript', 'JavaScript', 'HTML5', 'SCSS'],
  },
  {
    name: {
      es: 'Móvil',
      en: 'Mobile',
    },
    items: ['Kotlin', 'Jetpack Compose', 'Flutter', 'Firebase'],
  },
  {
    name: {
      es: 'Seguridad',
      en: 'Security',
    },
    items: ['SAST', 'DAST', 'SonarQube', 'OWASP Dependency-Check'],
  },
  {
    name: {
      es: 'Datos y herramientas',
      en: 'Data & tools',
    },
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Oracle', 'Docker', 'GitLab CI/CD', 'Git', 'Postman'],
  },
];

export const findProject = (id: string): Project | undefined => PROJECTS.find((p) => p.id === id);

/** Empresas y proyectos cuya descripción menciona una tecnología. */
export function usedIn(tech: string): string[] {
  const escaped = tech.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const mention = new RegExp(`(^|[^\\w])${escaped}($|[^\\w])`);
  return [
    ...JOBS.filter((job) => mention.test(job.description?.es ?? '')).map((job) => job.company),
    ...PROJECTS.filter((p) => p.tech.includes(tech) || mention.test(p.how.es)).map((p) => p.name),
  ];
}
