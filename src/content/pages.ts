import type { SimplePage } from './types'

/** Everything on these personal pages is a clearly marked placeholder. */
export const simplePages: SimplePage[] = [
  {
    slug: 'interests', title: 'Interests',
    description: 'A few things beyond the resume.', placeholder: true,
    sections: [
      { heading: 'Away from the keyboard', paragraphs: ['Add the hobbies, activities, or places you enjoy.'] },
      { heading: 'Lately', paragraphs: ['Share something you have been learning or spending time on recently.'] },
    ],
  },
  {
    slug: 'uses', title: 'Tools I use',
    description: 'A place for the tools and habits that make everyday work better.', placeholder: true,
    sections: [
      { heading: 'Software', bullets: ['Tool name — What you use it for and why.'] },
      { heading: 'Hardware', bullets: ['Item name — A short, personal note.'] },
      { heading: 'Workflow', paragraphs: ['Describe a habit or setup that works well for you.'] },
    ],
  },
]
