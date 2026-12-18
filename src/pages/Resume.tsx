import { education, experience, profile, publications, skills } from '../content/profile'
import { PageHeading } from '../components/Content'

export default function Resume() {
  return (
    <article>
      <PageHeading title="Experience" description="Work, education, and research.">
        <a className="resume-download" href={profile.resumeFile} download="Evan-Inrig-Resume.pdf">Download resume ↓ <span className="meta">PDF</span></a>
      </PageHeading>
      <section className="content-section" aria-labelledby="work-heading">
        <h2 id="work-heading">Work</h2>
        {experience.map((job) => <section className="resume-entry" key={job.title}>
          <h3>{job.title}</h3>
          <p className="entry-organization">{job.organization}</p>
          <p className="meta">{job.dates}</p>
          <ul>{job.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
        </section>)}
      </section>
      <section className="content-section" aria-labelledby="education-heading">
        <h2 id="education-heading">Education</h2>
        {education.map((item) => <section className="resume-entry" key={item.school}><h3>{item.school}</h3><p className="meta">{item.location} · {item.dates}</p><p>{item.degree}</p>{item.details && <p>{item.details}</p>}</section>)}
      </section>
      <section className="content-section" aria-labelledby="publications-heading"><h2 id="publications-heading">Publications & poster presentations</h2><p className="meta">Peer reviewed</p><ul>{publications.map((publication) => <li key={publication}>{publication}</li>)}</ul></section>
      <section className="content-section" aria-labelledby="skills-heading"><h2 id="skills-heading">Skills</h2><dl className="skills-list">{skills.map((skill) => <div key={skill.label}><dt>{skill.label}</dt><dd>{skill.value}</dd></div>)}</dl></section>
      <p>Selected work is collected on the <a href="#/projects">projects page</a>.</p>
    </article>
  )
}
