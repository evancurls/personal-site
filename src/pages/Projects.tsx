import { projects } from '../content/projects'
import { PageHeading, Placeholder } from '../components/Content'

export default function Projects() {
  return (
    <>
      <PageHeading title="Projects" description="" />
      <div className="entry-list">
        {projects.map((project) =>
          <article key={project.slug} className="list-entry">
            <p className="meta">{project.dates}</p>
            <h2>
              <a href={`#/projects/${project.slug}`}>{project.title}</a>
              {project.placeholder && <Placeholder />}
            </h2>
            <p>{project.summary}</p>
            <p className="meta">{project.technologies.join(' · ')}</p>
            <a className="read-more" href={`#/projects/${project.slug}`}>Read project →</a></article>)}</div>
    </>
  )
}
