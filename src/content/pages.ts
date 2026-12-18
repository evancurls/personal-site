import type { SimplePage } from './types'

/** Everything on these personal pages is a clearly marked placeholder. */
export const simplePages: SimplePage[] = [
  {
    slug: 'reading', title: 'Reading',
    description: 'A small shelf of books, papers, and things worth returning to.', placeholder: true,
    sections: [
      { heading: 'Currently reading', bullets: ['Book or paper title — Author. Add a sentence about why you picked it up.'] },
      { heading: 'Finished', bullets: ['Book or paper title — Author. Add a short reflection or a favorite idea.'] },
      { heading: 'On the list', bullets: ['The next book or paper you would like to read.'] },
    ],
  },
  {
    slug: 'blogroll', title: 'Blogroll',
    description: 'People and corners of the internet worth following.', placeholder: true,
    sections: [
      { heading: 'People', bullets: ['Name of a writer — What makes their writing worth reading.'] },
      { heading: 'Places', bullets: ['Name of a publication or community — A short description.'] },
    ],
  },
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
