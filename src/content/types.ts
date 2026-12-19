export interface Section {
  heading: string
  paragraphs?: string[]
  bullets?: string[]
  placeholder?: boolean
}

export interface Article {
  slug: string
  title: string
  description: string
  date?: string // YYYY-MM-DD. Leave undefined until the article has a real date.
  placeholder: boolean
  sections: Section[]
}

export interface Project {
  slug: string
  title: string
  role: string
  dates: string
  summary: string
  technologies: string[]
  bullets: string[]
  sections: Section[]
  placeholder: boolean
  links?: { label: string; url: string }[]
  showcase?: {
    url: string
    description: string
    features: { title: string; description: string }[]
  }
}

export interface SimplePage {
  slug: string
  title: string
  description: string
  placeholder: boolean
  sections: Section[]
}
