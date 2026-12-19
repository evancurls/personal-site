import type { Project } from '../content/types'
import { ContentSections, PageHeading } from '../components/Content'
import ProjectShowcase from '../components/ProjectShowcase'

/** Reusable project layout. Add another object in src/content/projects.ts. */
export default function ProjectTemplate({ project }: { project: Project }) {
  return (
    <article>
      <p className="back-link"><a href="#/projects">← All projects</a></p>
      <PageHeading title={project.title} description={project.summary} placeholder={project.placeholder}>
        <p className="meta">{project.role}<br />{project.dates}</p>
      </PageHeading>
      {project.showcase && <ProjectShowcase project={project} />}
      <section className="content-section">
        <h2>Contributions</h2>
        <ul>{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
      </section>
      <section className="content-section">
        <h2>Built with</h2>
        <p>{project.technologies.join(' · ')}</p>
      </section>
      {!!project.links?.length && <nav className="inline-nav project-links" aria-label="Project links">{project.links.map((link) => <a key={link.url} href={link.url}>{link.label} ↗</a>)}</nav>}
      <ContentSections sections={project.sections} />
    </article>
  )
}
