import { useEffect, useRef } from 'react'
import Header from './components/Header'
import Search from './components/Search'
import LandingPage from './pages/LandingPage'
import Projects from './pages/Projects'
import Resume from './pages/Resume'
import Blog from './pages/Blog'
import Spotify from './pages/Spotify'
import Steam from './pages/Steam'
import Reading from './pages/Reading'
import Templates from './pages/Templates'
import ArticleTemplate from './templates/ArticleTemplate'
import ProjectTemplate from './templates/ProjectTemplate'
import SimplePageTemplate from './templates/SimplePageTemplate'
import { articleExample, projectExample, pageExample } from './templates/examples'
import { profile } from './content/profile'
import { projects } from './content/projects'
import { articles } from './content/writing'
import { simplePages } from './content/pages'
import { readingPage } from './content/books'
import { usePath } from './hooks/usePath'
import SceneExperience from './scene/SceneExperience'
import './App.css'

export default function App() {
  const path = usePath()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(path)
  const project = projects.find((item) => path === `/projects/${item.slug}`)
  const article = articles.find((item) => path === `/blog/${item.slug}`)
  const simplePage = simplePages.find((item) => path === `/${item.slug}`)
  const titles: Record<string, string> = { '/': profile.name, '/projects': 'Projects', '/experience': 'Experience', '/resume': 'Experience', '/about': 'About', '/blog': 'Blog', '/templates': 'Page templates', '/templates/article': 'Article template', '/templates/project': 'Project template', '/templates/page': 'Simple page template' }
  const activePath = path === '/blog' ? '/spotify' : path === '/blogroll' ? '/steam' : path
  const activityTitle = activePath === '/spotify' ? 'Spotify' : activePath === '/steam' ? 'Steam' : path === '/writing' ? 'Writing' : undefined
  const title = activityTitle || (path === '/reading' || path === '/books' ? readingPage.title : titles[path]) || project?.title || article?.title || simplePage?.title || 'Page not found'
  useEffect(() => {
    document.title = path === '/' ? `${profile.name} — Computer science & data science` : `${title} | ${profile.name}`
    if (previousPath.current !== path) {
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
      previousPath.current = path
    }
  }, [path, title])

  let content
  if (path === '/') content = <LandingPage />
  else if (path === '/projects') content = <Projects />
  else if (path === '/experience' || path === '/resume' || path === '/about') content = <Resume />
  else if (activePath === '/spotify') content = <Spotify />
  else if (activePath === '/steam') content = <Steam />
  else if (path === '/writing') content = <Blog />
  else if (path === '/reading' || path === '/books') content = <Reading />
  else if (path === '/templates') content = <Templates />
  else if (path === '/templates/article') content = <ArticleTemplate article={articleExample} />
  else if (path === '/templates/project') content = <ProjectTemplate project={projectExample} />
  else if (path === '/templates/page') content = <SimplePageTemplate page={pageExample} />
  else if (project) content = <ProjectTemplate project={project} />
  else if (article) content = <ArticleTemplate article={article} />
  else if (simplePage) content = <SimplePageTemplate page={simplePage} />
  else content = <><h1>Page not found</h1><p>That page hasn’t been written yet. <a href="#/">Head home →</a></p></>

  return (
    <SceneExperience>
      <div className={`site-shell ${path === '/' ? 'is-home' : ''}`}>
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
      {path !== '/' && <Header path={activePath} />}
      <main id="main-content" ref={main} tabIndex={-1}>{content}</main>
      <footer className="site-footer">
        <span>© {profile.name} {profile.copyrightStart}</span>
        <div>
          {/* <a href="#/templates">Page templates</a> */}
          <Search />
        </div>
      </footer>
      </div>
    </SceneExperience>
  )
}
