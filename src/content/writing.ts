import type { Article } from './types'

export const blog = {
  title: 'Blog',
  description: 'A notebook for ideas, projects, and things learned along the way.',
  placeholder: true,
}

/** Sample writing only. Replace these entries or use an empty array to start fresh. */
export const articles: Article[] = [
  {
    slug: 'a-first-note',
    title: 'A first note',
    description: 'A place for an introduction to this notebook and the things you want to write about.',
    placeholder: true,
    sections: [
      { heading: 'Start here', paragraphs: ['Replace this paragraph with your own introduction. What are you thinking about, building, or learning?'] },
      { heading: 'One idea at a time', paragraphs: ['Use this space for the main idea. A concrete example is a good place to begin.'] },
      { heading: 'What comes next', paragraphs: ['Close with a question, a next step, or something you want to explore.'] },
    ],
  },
  {
    slug: 'project-notes',
    title: 'Notes from a project',
    description: 'A reusable starting point for a build log, technical explanation, or lesson learned.',
    placeholder: true,
    sections: [
      { heading: 'The question', paragraphs: ['Describe the problem that led to the project.'] },
      { heading: 'The process', bullets: ['Explain an approach you tried.', 'Show a useful example.', 'Describe a tradeoff you made.'] },
      { heading: 'The takeaway', paragraphs: ['Write down what changed in your understanding.'] },
    ],
  },
]
