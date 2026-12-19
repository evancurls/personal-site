import type { Project } from './types'

/** Only facts present in the resume. Add verified project URLs to links when ready. */
export const projects: Project[] = [
  {
    slug: 'ahnstoppable-learning',
    title: 'Ahnstoppable Learning',
    role: 'Full-Stack Discussion Board Web App',
    dates: 'February 2026 - May 2026',
    summary: 'A full-stack discussion board for real-time student interactions and live classroom Q&A.',
    technologies: ['React', 'Tailwind CSS', 'Node.js', 'PostgreSQL'],
    bullets: [
      'Engineered a responsive full-stack web application using React and Tailwind CSS, backed by a Node.js/PostgreSQL backend to manage real-time student interactions, authentication, and data persistence.',
      'Collaborated with faculty to translate classroom needs into technical features, delivering a scalable tool for live Q&A sessions.',
    ],
    sections: [
      // { heading: 'A closer look', paragraphs: ['Add screenshots, a walkthrough, and what you learned while building this project.'], placeholder: true },
    ],
    placeholder: false,
  },
  {
    slug: 'volleyvision',
    title: 'VolleyVision',
    links: [{ label: 'Live app', url: 'https://volley-vision.vercel.app/' }],
    showcase: {
      url: 'https://volley-vision.vercel.app/',
      description: '',
      features: [
        { title: 'Video library', description: 'Search recordings and browse the Favorites, Unreviewed, and Processing views.' },
        { title: 'Tracking overlays', description: 'Toggle players, ball detections, motion trails, and labels during video review.' },
        { title: 'Clip-by-clip review', description: 'Explore detected plays and adjust the confidence threshold to refine the annotations.' },
      ],
    },
    role: 'Team Lead - Runner-Up, Waves Invitation Hackathon',
    dates: 'March 2026 - March 2026',
    summary: 'An AI-powered analytics platform with a video library, ball trajectory visualizations, and real-time player tracking.',
    technologies: ['React', 'Vite', 'PostgreSQL'],
    bullets: [
      'Led a three-person team through an under-five-day build that delivered four requested features and placed second at the Waves Innovation Summit.',
      'Built the React web application and video-presentation workflow for uploads, frame-extraction integration, and annotation overlays.',
    ],
    sections: [
      // { heading: 'A closer look', paragraphs: ['Add a demo, architecture notes, and reflections on leading the team.'], placeholder: true },
    ],
    placeholder: false,
  },
  {
    slug: 'pep9-compiler',
    title: 'Pep9 Compiler with Symbol Table',
    role: 'Compiler project',
    dates: 'September 2024 - November 2024',
    summary: 'A Java compiler translating Pep9 High-Level Language into assembly.',
    technologies: ['Java'],
    bullets: [
      'Developed a Java compiler translating Pep9 High-Level Language code into assembly, emulating the official Pep9 compiler.',
      'Designed and integrated a lexer, parser, symbol table, and code generator adhering to compiler design principles.',
    ],
    sections: [
      // { heading: 'A closer look', paragraphs: ['Add an example program, the generated assembly, and your design decisions.'], placeholder: true },
    ],
    placeholder: false,
  },
]
