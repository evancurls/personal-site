import type { Article, Project, SimplePage } from '../content/types'

// Copy any of these objects into its matching src/content/ file.
// The corresponding route and listing are created automatically.
export const articleExample: Article = {
  slug: 'your-article',
  title: 'Your article title',
  description: 'A short introduction to the idea you want to explore.',
  placeholder: true,
  sections: [
    { heading: 'The idea', paragraphs: ['Write the first paragraph of your article here.'] },
    { heading: 'An example', paragraphs: ['Make the idea concrete with a small example.'], bullets: ['An observation.', 'A useful detail.'] },
    { heading: 'Looking ahead', paragraphs: ['Leave the reader with a next step or an open question.'] },
  ],
}

export const projectExample: Project = {
  slug: 'your-project',
  title: 'Your project title',
  role: 'Your role',
  dates: 'Month YYYY - Month YYYY',
  summary: 'One sentence about the problem and what you built.',
  technologies: ['Technology one', 'Technology two'],
  bullets: ['Describe your own contribution.', 'Add a specific, verified result.'],
  placeholder: true,
  sections: [
    { heading: 'The problem', paragraphs: ['Who was this for, and what needed to change?'] },
    { heading: 'The approach', paragraphs: ['Describe the decisions that shaped the solution.'] },
    { heading: 'What I learned', paragraphs: ['Share a reflection and what you would try next.'] },
  ],
  // Add real links when available: links: [{ label: 'Source', url: 'https://...' }],
}

export const pageExample: SimplePage = {
  slug: 'your-page',
  title: 'Your page title',
  description: 'A short introduction to this page.',
  placeholder: true,
  sections: [
    { heading: 'A first section', paragraphs: ['Replace this with your own text.'] },
    { heading: 'A short list', bullets: ['First item.', 'Second item.'] },
  ],
}
