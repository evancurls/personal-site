import { useEffect, useRef, useState } from 'react'
import { projects } from '../content/projects'
import { simplePages } from '../content/pages'
import { readingPage } from '../content/books'

const searchablePages = [
  { title: 'Home', path: '/', description: 'About Evan Inrig' },
  { title: 'Experience', path: '/experience', description: 'Work, education, publications, skills, and resume' },
  { title: 'Projects', path: '/projects', description: 'Selected software and data projects' },
  { title: 'Spotify', path: '/spotify', description: 'Music, top artists, top tracks, and recent listening' },
  { title: 'Steam', path: '/steam', description: 'Games, library, playtime, and recent activity' },
  { title: readingPage.title, path: '/reading', description: readingPage.description },
  ...projects.map((p) => ({ title: p.title, path: `/projects/${p.slug}`, description: p.summary })),
  ...simplePages.map((p) => ({ title: p.title, path: `/${p.slug}`, description: p.description })),
  { title: 'Page templates', path: '/templates', description: 'Editable article, project, and simple page samples' },
]

export default function Search() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const results = searchablePages.filter((p) => `${p.title} ${p.description}`.toLowerCase().includes(query.trim().toLowerCase()))
  function open() {
    setQuery('')
    dialog.current?.showModal()
    input.current?.focus()
  }
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && (event.key === '/' || event.key.toLowerCase() === 'k')) {
        event.preventDefault()
        if (dialog.current?.open) dialog.current.close()
        else open()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])
  return (
    <>
      <button className="search-trigger" onClick={open}>Search <kbd>ctrl /</kbd></button>
      <dialog ref={dialog} className="search-dialog" aria-labelledby="search-title" onClick={(event) => { if (event.target === dialog.current) dialog.current.close() }}>
        <div className="search-top"><h2 id="search-title">Search this site</h2><button aria-label="Close search" onClick={() => dialog.current?.close()}>Esc</button></div>
        <label className="sr-only" htmlFor="site-search">Search pages by title or topic</label>
        <input ref={input} id="site-search" type="search" placeholder="Search pages by title or topic…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <p className="search-count meta" role="status">{results.length} {results.length === 1 ? 'page' : 'pages'} found</p>
        <ul className="search-results">{results.map((result) => <li key={result.path}><a href={`#${result.path}`} onClick={() => dialog.current?.close()}>{result.title}<span>{result.description}</span></a></li>)}</ul>
        {!results.length && <p>No pages found. Try another word.</p>}
      </dialog>
    </>
  )
}
