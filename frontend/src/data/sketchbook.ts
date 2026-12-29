export interface AboutParagraph {
  id: string;
  lead: string;
  highlight: string;
  tail: string;
  marginNote: string;
  codeNote?: string;
}

export interface EducationEntry {
  id: string;
  period: string;
  qualification: string;
  institution: string;
  location: string;
  summary: string;
}

export interface SkillGroup {
  id: string;
  name: 'Frontend' | 'Backend & Database' | 'AI & NLP' | 'Tools';
  description: string;
  items: {
    id: string;
    name: string;
    detail: string;
    tags: string[];
  }[];
}

export interface SkillTool {
  id: string;
  name: string;
  category: string;
  toolKind?: string;
  measurement?: string;
  years?: string;
  stickyNote?: string;
  tags: string[];
  redCallout?: string;
}

export const ABOUT_SPREAD = {
  sheetLabel: '04 — About & Education',
  leftHeader: 'About Me',
  rightHeader: 'Education',
  heading: 'Building practical web apps and applied NLP tools',
  subheading: 'First-person background, academic path, and target role',
  paragraphs: [
    {
      id: 'about-1',
      lead: 'I am a BEng (Hons) Software Engineering student at ',
      highlight: 'ESOFT Metro Campus, Batticaloa',
      tail: ', focused on writing clean, maintainable software.',
      marginNote: 'BEng (Hons) · 2026 – Present',
    },
    {
      id: 'about-2',
      lead: 'On the web side, I build full-stack applications using ',
      highlight: 'React, PHP, and MySQL',
      tail: ' with structured relational schemas, server-side validation, and responsive interfaces.',
      marginNote: 'Full-stack web apps',
    },
    {
      id: 'about-3',
      lead: 'On the AI side, I develop conversational assistants and text-matching tools using ',
      highlight: 'Python and NLP libraries',
      tail: ' such as NLTK, spaCy, and scikit-learn.',
      marginNote: 'Applied NLP & chatbots',
    },
    {
      id: 'about-4',
      lead: 'I am currently seeking an ',
      highlight: 'entry-level developer position',
      tail: ' where I can contribute to real production codebases, learn from experienced engineers, and grow across full-stack and AI engineering.',
      marginNote: 'Open to entry-level roles',
    },
  ] as AboutParagraph[],
  education: [
    {
      id: 'edu-beng',
      period: '2026 – Present',
      qualification: 'BEng (Hons) Software Engineering',
      institution: 'ESOFT Metro Campus',
      location: 'Batticaloa, Sri Lanka',
      summary:
        'Focusing on software architecture, web engineering, database systems, and applied artificial intelligence.',
    },
    {
      id: 'edu-hnd',
      period: '2024 – 2026',
      qualification: 'HND in Computing (Software Engineering)',
      institution: 'ESOFT Metro Campus',
      location: 'Batticaloa, Sri Lanka',
      summary:
        'Completed core coursework and practical projects in programming, relational databases, web development, and system design.',
    },
  ] as EducationEntry[],
};

export const SKILLS_TOOLBOX = {
  sheetLabel: '03 — Skills',
  heading: 'Technical Skills',
  subheading: 'Core languages, frameworks, and tools used across my projects.',
  groups: [
    {
      id: 'frontend',
      name: 'Frontend',
      description: 'Responsive interfaces, component architecture, and accessible markup.',
      items: [
        {
          id: 'react-ts',
          name: 'React & TypeScript',
          detail: 'Component-driven UIs, hooks, state management, and client-side routing.',
          tags: ['React', 'TypeScript', 'Vite', 'Next.js'],
        },
        {
          id: 'html-css-js',
          name: 'HTML5, CSS3 & JavaScript',
          detail: 'Semantic HTML, responsive layouts (Grid/Flexbox), and DOM interactivity.',
          tags: ['HTML5', 'CSS3', 'JavaScript (ES6+)'],
        },
      ],
    },
    {
      id: 'backend-db',
      name: 'Backend & Database',
      description: 'Server-side logic, REST APIs, authentication, and relational data modeling.',
      items: [
        {
          id: 'php-mysql',
          name: 'PHP & MySQL',
          detail: 'Server-rendered apps, PDO prepared statements, transactions, and schema design.',
          tags: ['PHP 8', 'MySQL', 'PDO', 'Sessions'],
        },
        {
          id: 'node-pg',
          name: 'Node.js, Python APIs & PostgreSQL',
          detail: 'REST API endpoints, input validation, and relational database integration.',
          tags: ['Node.js', 'Flask', 'PostgreSQL', 'REST APIs'],
        },
      ],
    },
    {
      id: 'ai-nlp',
      name: 'AI & NLP',
      description: 'Intent classification, text preprocessing, and similarity matching.',
      items: [
        {
          id: 'python-nlp',
          name: 'Python NLP Libraries',
          detail: 'Tokenization, lemmatization, TF-IDF vectorization, and resume/intent matching.',
          tags: ['Python', 'NLTK', 'spaCy', 'scikit-learn'],
        },
      ],
    },
    {
      id: 'tools',
      name: 'Tools',
      description: 'Version control, local environments, and deployment platforms.',
      items: [
        {
          id: 'dev-tools',
          name: 'Development & Deployment',
          detail: 'Source control, API testing, and hosting web applications.',
          tags: ['Git & GitHub', 'VS Code', 'Vercel', 'Render', 'Postman'],
        },
      ],
    },
  ] as SkillGroup[],
  tools: [] as SkillTool[],
};

export interface ExperienceEntry {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  engineeringNote: string;
  highlights: string[];
}

export const EXPERIENCE_TIMELINE = {
  sheetLabel: 'Experience',
  heading: 'Experience',
  subheading: '',
  entries: [] as ExperienceEntry[],
};
