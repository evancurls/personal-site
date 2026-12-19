import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { ProfileName } from '../components/Header'

export default function LandingPage() {
  return (
    <>
      <header className="home-heading">
        <div className="profile-image">
          {profile.photo ? <img src={profile.photo} alt={profile.photoAlt} width="150" height="150" /> : <div className="photo-placeholder" aria-label="Profile photo placeholder"><span aria-hidden="true">EI</span><small>Photo placeholder</small></div>}
        </div>
        <div className="home-intro">
          <h1><ProfileName /></h1>
          <p className="tagline">{profile.tagline}</p>
          <nav aria-label="Explore" className="home-nav">
            <a href="#/spotify">Spotify</a><span aria-hidden="true">·</span>
            <a href="#/reading">Reading</a><span aria-hidden="true">·</span>
            <a href="#/steam">Steam</a></nav>
        </div>
      </header>
      <section className="home-section" aria-labelledby="about-heading">
        <h2 id="about-heading">About</h2>
        <div className="home-prose">
          <p>I'm currently a Computer Science student at USC in Los Angeles. I'm a developer with a passion for the collaboration of data and education.</p>
          <p>I've worked with high volume sports data at Stats Perform, ccontributed to app migration and innovation for Slopes on iOS, and created reports and tools for data validation and business intelligence at Pepperdine.</p>
          <p>I'm currently interested in applying AI into my development cycle, and am working on projects that efficiently capture that interest. Outside of the development field I love music, books, and (unfortunately) League of Legends.</p>
          <a href="#/experience">More about my experience →</a>
          {/* <p className="personal-placeholder"><Placeholder>Personal intro placeholder</Placeholder><br />Add a few lines about what interests you and what you enjoy outside of work.</p> */}
        </div>
      </section>
      <section className="home-section" aria-labelledby="featured-heading">
        <h2 id="featured-heading">Featured</h2>
        <ul className="featured-list">{projects.map((project) => <li key={project.slug}>
          <a href={`#/projects/${project.slug}`}>{project.title}</a>
          <span className="featured-date">{project.dates.split(' - ').at(-1)}</span></li>)}
        </ul>
      </section>
      <section className="home-section" aria-labelledby="other-heading">
        <h2 id="other-heading">And Etc..</h2>
        <nav className="text-links" aria-label="Other pages">
          <a href="#/projects">Projects</a>
          <a href="#/experience">Resume</a>
          <a href="#/reading">Reading List</a>
          {/* <a href="#/interests">Interests</a> */}
          {/* <a href="#/uses">Tools I use</a> */}
          {/* <a href="#/spotify">Spotify</a> */}
          {/* <a href="#/steam">Steam</a> */}
          </nav>
      </section>
      <section className="home-section" aria-labelledby="elsewhere-heading">
        <h2 id="elsewhere-heading">Contact Me</h2>
        <nav className="text-links" aria-label="Social links">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.github}>GitHub</a>
          <a href={profile.linkedin}>LinkedIn</a>
        </nav>
      </section>
    </>
  )
}
