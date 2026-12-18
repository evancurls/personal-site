import type { Section } from '../content/types'

export function Placeholder({ children = 'Placeholder' }: { children?: React.ReactNode }) {
  return <span className="placeholder-label">{children}</span>
}

export function ContentSections({ sections }: { sections: Section[] }) {
  return sections.map((section) => (
    <section className="content-section" key={section.heading}>
      <h2>{section.heading} {section.placeholder && <Placeholder />}</h2>
      {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
    </section>
  ))
}

export function PageHeading({ title, description, placeholder = false, children }: {
  title: string; description?: string; placeholder?: boolean; children?: React.ReactNode
}) {
  return (
    <header className="page-heading">
      {placeholder && <Placeholder>Placeholder page</Placeholder>}
      <h1>{title}</h1>
      {description && <p className="page-description">{description}</p>}
      {children}
    </header>
  )
}
