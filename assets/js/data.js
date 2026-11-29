// Concise, recruiter-focused profile data for Antonio Marcos Castro (am-castro)

export const PROFILE = {
  name: 'Antonio Marcos Castro',
  displayName: 'Marcos Queiroz',
  handle: 'am-castro',
  company: 'F13 Tecnologia',
  university: 'Universidade Estadual do Ceará (UECE)',
  location: 'Fortaleza, CE — Brasil',
  email: 'antoniomarcos.job@gmail.com',
  github: 'https://github.com/am-castro',
  linkedin: 'https://www.linkedin.com/in/antoniosoft/',
  avatar: './assets/images/profile.jpeg',
};

// Classic GitHub language colors
export const LANG_COLORS = {
  Java: '#b07219',
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Angular: '#dd0031',
  'Angular (v9–v22)': '#dd0031',
  Go: '#00add8',
  Python: '#3572a5',
  Flutter: '#02569b',
  Dart: '#00b4ab',
  C: '#555555',
  PHP: '#4f5d95',
  Shell: '#89e051',
  SQL: '#e38c00',
  'Spring Boot': '#6db33f',
  'Node.js': '#339933',
  Electron: '#47848f',
  PostgreSQL: '#336791',
  MySQL: '#00758f',
  MariaDB: '#003545',
  'SQL Server': '#cc2927',
  Oracle: '#f80000',
  SQLite: '#0f80cc',
  MongoDB: '#47a248',
  Redis: '#dc382d',
  'Firebase / NoSQL': '#ffca28',
  Docker: '#2496ed',
  Linux: '#d97706',
  Git: '#f05032',
  'CI/CD': '#2088ff',
  Figma: '#a259ff',
  TailwindCSS: '#06b6d4',
  'SCSS / CSS3': '#c6538c',
  HTML5: '#e34c26',
  'OAuth 2.0 / OIDC': '#1f883d',
  'LDAP / AD': '#545d68',
  RxJS: '#b7178c',
  'Chart.js': '#ff6384',
  Jasmine: '#8a4182',
  'IA Aplicada': '#8250df',
};

// All stack groups visible simultaneously (no hidden tabs) for fast recruiter scanning
export const STACK_GROUPS = [
  {
    id: 'languages',
    titleKey: 'stack.group.languages',
    items: ['Java', 'TypeScript', 'JavaScript', 'Go', 'Python', 'Dart', 'C', 'PHP', 'Shell', 'SQL'],
  },
  {
    id: 'frontend-mobile',
    titleKey: 'stack.group.frontend',
    items: ['Angular (v9–v22)', 'Flutter', 'RxJS', 'TailwindCSS', 'SCSS / CSS3', 'HTML5', 'Electron', 'Chart.js', 'Jasmine', 'Figma'],
  },
  {
    id: 'backend-security',
    titleKey: 'stack.group.backend',
    items: ['Spring Boot', 'Node.js', 'OAuth 2.0 / OIDC', 'LDAP / AD'],
  },
  {
    id: 'databases',
    titleKey: 'stack.group.databases',
    items: ['PostgreSQL', 'MySQL', 'MariaDB', 'SQL Server', 'Oracle', 'SQLite', 'MongoDB', 'Redis', 'Firebase / NoSQL'],
  },
  {
    id: 'infra-tools',
    titleKey: 'stack.group.infra',
    items: ['Linux', 'Docker', 'Git', 'CI/CD', 'IA Aplicada'],
  },
];

// Ordered strictly by seniority and recruiter relevance (zero filler / academic exercises)
export const PROJECTS = [
  {
    id: 'estoque-os',
    repoName: 'enterprise/controle-estoque-os',
    visibility: { pt: 'Produção', en: 'Production', de: 'Produktion' },
    primaryLang: 'Java',
    year: '2024–2025',
    title: {
      pt: 'Sistema de Controle de Estoque & Ordens de Serviço',
      en: 'Inventory & Work Order Management Platform',
      de: 'Bestands- & Arbeitsauftragsplattform',
    },
    desc: {
      pt: 'Sistema corporativo completo para gestão de estoque, notas fiscais, solicitações e acompanhamento ponta a ponta de ordens de serviço em uma única aplicação.',
      en: 'Enterprise platform handling inventory control, invoices, service requests, and end-to-end work order tracking in a single workflow.',
      de: 'Unternehmensplattform für Bestandsverwaltung, Rechnungsabwicklung, Serviceanfragen und durchgängige Steuerung von Arbeitsaufträgen in einem System.',
    },
    highlights: {
      pt: [
        'Backend em Java / Spring Boot com modelagem relacional em PostgreSQL',
        'Frontend modular em Angular + TypeScript focado em produtividade operacional',
      ],
      en: [
        'Java / Spring Boot backend with relational PostgreSQL modeling',
        'Modular Angular + TypeScript frontend built for operational speed',
      ],
      de: [
        'Java / Spring Boot Backend mit relationaler Datenmodellierung in PostgreSQL',
        'Modulares Angular + TypeScript Frontend für hohe betriebliche Effizienz',
      ],
    },
    tech: ['Java', 'Spring Boot', 'Angular', 'TypeScript', 'PostgreSQL'],
    repoUrl: null,
  },
  {
    id: 'glpi-sso',
    repoName: 'am-castro/glpi-singlesignon',
    visibility: { pt: 'Open Source', en: 'Open Source', de: 'Open Source' },
    primaryLang: 'PHP',
    year: '2026',
    title: {
      pt: 'GLPI Single Sign-On (OAuth 2.0 & OpenID Connect)',
      en: 'GLPI Single Sign-On (OAuth 2.0 & OpenID Connect)',
      de: 'GLPI Single Sign-On (OAuth 2.0 & OpenID Connect)',
    },
    desc: {
      pt: 'Plugin de autenticação Single Sign-On corporativa para GLPI utilizando OAuth 2.0 e OpenID Connect, conectando a central de TI a provedores modernos de identidade.',
      en: 'Enterprise Single Sign-On authentication plugin for GLPI using OAuth 2.0 and OpenID Connect, integrating IT service desks with modern identity providers.',
      de: 'Enterprise-SSO-Plugin für GLPI auf Basis von OAuth 2.0 und OpenID Connect zur Anbindung von IT-Service-Desks an moderne Identity Provider.',
    },
    highlights: {
      pt: [
        'Fluxo completo OAuth 2.0 / OIDC integrado ao ciclo de sessão do GLPI',
        'Redução de fricção de login com autenticação centralizada e segura',
      ],
      en: [
        'Full OAuth 2.0 / OIDC authentication flow integrated into GLPI sessions',
        'Centralized, secure enterprise login with reduced credential friction',
      ],
      de: [
        'Vollständiger OAuth 2.0 / OIDC-Authentifizierungsfluss direkt in GLPI-Sitzungen',
        'Zentrale, sichere Unternehmensanmeldung ohne redundante Zugangsdaten',
      ],
    },
    tech: ['PHP', 'OAuth 2.0 / OIDC', 'SSO', 'GLPI'],
    repoUrl: 'https://github.com/am-castro/glpi-singlesignon',
  },
  {
    id: 'ldap-manager',
    repoName: 'enterprise/ldap-manager',
    visibility: { pt: 'Segurança', en: 'Security', de: 'Sicherheit' },
    primaryLang: 'Java',
    year: '2024',
    title: {
      pt: 'LDAP Manager — Gestão & Auditoria de Active Directory',
      en: 'LDAP Manager — Active Directory Audit & Control',
      de: 'LDAP Manager — Active-Directory-Verwaltung & Audit',
    },
    desc: {
      pt: 'Interface delegada para administrar operações no Active Directory / LDAP com controle granular de permissões e trilha de auditoria sem expor credenciais administrativas.',
      en: 'Delegated Active Directory / LDAP console with granular permissions and audit trails without exposing raw admin credentials.',
      de: 'Delegierte Konsole für Active-Directory-/LDAP-Operationen mit feingranularen Berechtigungen und vollständigen Audit-Protokollen ohne Freigabe von Admin-Zugangsdaten.',
    },
    highlights: {
      pt: [
        'Controle de acesso delegado (RBAC) e registro auditável de alterações',
        'Arquitetura desacoplada em Java / Spring Boot + Angular',
      ],
      en: [
        'Delegated role-based access control and auditable change logs',
        'Decoupled Java / Spring Boot + Angular architecture',
      ],
      de: [
        'Rollenbasierte Zugriffskontrolle (RBAC) mit revisionssicherer Protokollierung',
        'Entkoppelte Architektur mit Java / Spring Boot und Angular',
      ],
    },
    tech: ['Java', 'Spring Boot', 'Angular', 'LDAP / AD'],
    repoUrl: null,
  },
  {
    id: 'leads-analytics',
    repoName: 'enterprise/leads-analytics',
    visibility: { pt: 'Web & Dados', en: 'Web & Data', de: 'Web & Daten' },
    primaryLang: 'TypeScript',
    year: '2024',
    title: {
      pt: 'Leads Analytics para Landing Pages',
      en: 'Landing Page Leads Analytics',
      de: 'Leads Analytics für Landingpages',
    },
    desc: {
      pt: 'Telemetria de interações em landing pages mostrando onde, como e em quais horários os visitantes clicam para orientar campanhas e aumentar a geração de leads.',
      en: 'Click and engagement telemetry for landing pages showing where, how, and when visitors convert to guide lead generation.',
      de: 'Interaktions- und Klick-Telemetrie für Landingpages zur Analyse von Ort, Verhalten und Spitzenzeiten für höhere Lead-Konversionen.',
    },
    highlights: {
      pt: [
        'Dashboards interativos com Chart.js e métricas por janela de horário',
        'Persistência orientada a documentos em MongoDB para eventos de acesso',
      ],
      en: [
        'Interactive Chart.js dashboards with peak-hour analytics',
        'Document-oriented MongoDB ingestion for high-volume click events',
      ],
      de: [
        'Interaktive Chart.js-Dashboards mit zeitbasierter Auswertung',
        'Dokumentenorientierte Ereignisspeicherung in MongoDB',
      ],
    },
    tech: ['TypeScript', 'Angular', 'Node.js', 'MongoDB', 'Chart.js'],
    repoUrl: null,
  },
  {
    id: 'keypiano',
    repoName: 'am-castro/piano',
    visibility: { pt: 'Open Source', en: 'Open Source', de: 'Open Source' },
    primaryLang: 'JavaScript',
    year: '2026',
    title: {
      pt: 'KeyPiano — Sintetizador Web Interativo',
      en: 'KeyPiano — Interactive Web Synthesizer',
      de: 'KeyPiano — Interaktiver Web-Synthesizer',
    },
    desc: {
      pt: 'Piano virtual de 2 oitavas (C4–B5) em JavaScript puro (ES Modules) e Web Audio API, com 6 timbres sintetizados, layouts ABNT2/US, pedal sustain e acessibilidade ARIA completa.',
      en: '2-octave virtual piano (C4–B5) in vanilla JavaScript (ES Modules) and Web Audio API with 6 synthesized timbres, ABNT2/US layouts, sustain pedal, and full ARIA support.',
      de: 'Virtuelles 2-Oktaven-Klavier (C4–B5) in reinem JavaScript (ES-Module) und Web Audio API mit 6 synthetisierten Klangfarben, ABNT2/US-Layouts, Sustain-Pedal und vollständiger ARIA-Barrierefreiheit.',
    },
    highlights: {
      pt: [
        'Zero dependências externas — síntese de áudio nativa em tempo real',
        'Suporte total a teclado físico, mouse, foco acessível e localStorage',
      ],
      en: [
        'Zero external dependencies — real-time native Web Audio synthesis',
        'Full keyboard, mouse, ARIA focus accessibility, and localStorage state',
      ],
      de: [
        'Keine externen Abhängigkeiten — native Echtzeit-Audiosynthese im Browser',
        'Tastatur-, Maus-, ARIA-Fokussteuerung und Persistenz über localStorage',
      ],
    },
    tech: ['JavaScript', 'Web Audio API', 'ES Modules', 'CSS3', 'ARIA'],
    repoUrl: 'https://github.com/am-castro/piano',
  },
];

export const EXPERIENCE = [
  {
    id: 'f13',
    period: { pt: 'Atual', en: 'Current', de: 'Aktuell' },
    role: {
      pt: 'Desenvolvedor Fullstack Sênior',
      en: 'Senior Fullstack Developer',
      de: 'Senior Fullstack-Entwickler',
    },
    org: 'F13 Tecnologia',
    location: 'Fortaleza, CE',
    summary: {
      pt: 'Arquitetura e desenvolvimento de sistemas corporativos ponta a ponta com Angular (v9 até v22), Java/Spring Boot, bancos relacionais e NoSQL, integrações de segurança e identidade (OAuth 2.0 / OIDC / LDAP), apps multiplataforma (Flutter) e automações em Python, Go e Shell.',
      en: 'End-to-end architecture and engineering of enterprise systems with Angular (v9 through v22), Java/Spring Boot, SQL/NoSQL databases, identity & security integrations (OAuth 2.0 / OIDC / LDAP), cross-platform apps (Flutter), and Python/Go/Shell automation.',
      de: 'End-to-End-Architektur und Entwicklung von Unternehmenssystemen mit Angular (v9 bis v22), Java/Spring Boot, SQL-/NoSQL-Datenbanken, Identitäts- & Sicherheitsintegrationen (OAuth 2.0 / OIDC / LDAP), plattformübergreifenden Apps (Flutter) sowie Automatisierungen in Python, Go und Shell.',
    },
  },
  {
    id: 'uece',
    period: { pt: 'Em andamento', en: 'In progress', de: 'Laufend' },
    role: {
      pt: 'Bacharelado em Ciência da Computação',
      en: 'B.Sc. in Computer Science',
      de: 'B.Sc. Informatik (Computer Science)',
    },
    org: 'Universidade Estadual do Ceará (UECE)',
    location: 'Fortaleza, CE',
    summary: {
      pt: 'Formação acadêmica sólida em algoritmos, estruturas de dados (C), sistemas operacionais, redes, bancos de dados e Inteligência Artificial aplicada.',
      en: 'Strong academic foundation in algorithms, data structures (C), operating systems, networking, databases, and applied Artificial Intelligence.',
      de: 'Fundierte akademische Ausbildung in Algorithmen, Datenstrukturen (C), Betriebssystemen, Netzwerken, Datenbanken und angewandter Künstlicher Intelligenz.',
    },
  },
];

export const SNAKE_TECH_FACTS = [
  { pt: 'Java & Spring Boot • APIs Corporativas', en: 'Java & Spring Boot • Enterprise APIs', de: 'Java & Spring Boot • Enterprise-APIs' },
  { pt: 'Angular v9 → v22 • 13+ versões em produção', en: 'Angular v9 → v22 • 13+ versions in prod', de: 'Angular v9 → v22 • 13+ Versionen produktiv' },
  { pt: 'Go, Python & Shell • Automação & Sistemas', en: 'Go, Python & Shell • Automation & Systems', de: 'Go, Python & Shell • Automatisierung' },
  { pt: 'Flutter & Dart • Mobile Multiplataforma', en: 'Flutter & Dart • Cross-Platform Mobile', de: 'Flutter & Dart • Cross-Platform Mobile' },
  { pt: 'C & PHP • Baixo Nível & Plugins SSO', en: 'C & PHP • Low-Level & SSO Plugins', de: 'C & PHP • Systemnah & SSO-Plugins' },
  { pt: 'OAuth 2.0, OIDC & LDAP • Segurança', en: 'OAuth 2.0, OIDC & LDAP • Security', de: 'OAuth 2.0, OIDC & LDAP • Sicherheit' },
  { pt: 'PostgreSQL, Oracle, SQL Server, MongoDB & Redis', en: 'PostgreSQL, Oracle, SQL Server, MongoDB & Redis', de: 'PostgreSQL, Oracle, SQL Server, MongoDB & Redis' },
  { pt: 'F13 Tecnologia • Dev Sênior (Fortaleza-CE)', en: 'F13 Tecnologia • Senior Dev (Brazil)', de: 'F13 Tecnologia • Senior-Entwickler' },
  { pt: 'UECE • Ciência da Computação', en: 'UECE • Computer Science', de: 'UECE • Informatik-Studium' },
  { pt: 'KeyPiano • Web Audio API Zero-Deps', en: 'KeyPiano • Zero-Deps Web Audio API', de: 'KeyPiano • Zero-Deps Web Audio API' },
];
