import { useEffect, useState } from 'react'
import { PageHeading } from '../components/Content'
import { parseBooks, readingPage } from '../content/books'
import type { Book } from '../content/books'

function BookList({ books }: { books: Book[] }) {
  return (
    <ul className="book-list">
      {books.map((book, index) => (
        <li key={`${book.bookName}-${book.bookAuthor}-${index}`}>
          <span className="book-name">{book.bookName}</span>
          <span className="book-leader" aria-hidden="true" />
          <span className="book-author">{book.bookAuthor}</span>
        </li>
      ))}
    </ul>
  )
}

export function BookSections({ books }: { books: Book[] }) {
  const current = books.filter((book) => book.yearReading === 'currently reading')
  const toRead = books.filter((book) => book.yearReading === 'to read')
  const years = [...new Set(books.flatMap((book) => typeof book.yearReading === 'number' ? [book.yearReading] : []))].sort((a, b) => b - a)

  return (
    <>
      <section className="reading-section" id="currently-reading" aria-labelledby="currently-reading-heading">
        <h2 id="currently-reading-heading">Currently reading</h2>
        {current.length ? <BookList books={current} /> : <p className="reading-empty">Nothing on the nightstand right now.</p>}
      </section>
      <section className="reading-section" id="to-read" aria-labelledby="to-read-heading">
        <h2 id="to-read-heading">To read</h2>
        {toRead.length ? <BookList books={toRead} /> : <p className="reading-empty">No books queued yet.</p>}
      </section>
      {years.map((year) => {
        const finished = books.filter((book) => book.yearReading === year)
        return (
          <section className="reading-section" id={`year-${year}`} key={year} aria-labelledby={`year-${year}-heading`}>
            <h2 id={`year-${year}-heading`}>{year}{' '}<span className="year-count">{finished.length} {finished.length === 1 ? 'book' : 'books'}</span></h2>
            <BookList books={finished} />
          </section>
        )
      })}
      {!years.length && <section className="reading-section" aria-labelledby="finished-heading"><h2 id="finished-heading">Finished</h2><p className="reading-empty">No finished books yet.</p></section>}
    </>
  )
}

type ReadingState = { status: 'loading' } | { status: 'loaded'; books: Book[] } | { status: 'error' }

export default function Reading() {
  const [state, setState] = useState<ReadingState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    async function loadBooks() {
      try {
        // Relative to index.html, so subdirectory hosting and hash routes work.
        const response = await fetch('./books.json', { signal: controller.signal, cache: 'no-cache' })
        if (!response.ok) throw new Error('Unable to load books.json.')
        const books = parseBooks(await response.json())
        if (!controller.signal.aborted) setState({ status: 'loaded', books })
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' })
      }
    }
    void loadBooks()
    return () => controller.abort()
  }, [])

  return (
    <div className="reading-page">
      <PageHeading title={readingPage.title} description={readingPage.description} />
      {state.status === 'loading' && <p className="reading-message" role="status">Loading books…</p>}
      {state.status === 'error' && <p className="reading-message" role="alert">The reading list is temporarily unavailable. Please try again later.</p>}
      {state.status === 'loaded' && <BookSections books={state.books} />}
    </div>
  )
}
