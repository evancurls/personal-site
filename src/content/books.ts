export interface Book {
  bookName: string
  bookAuthor: string
  yearReading: number | 'currently reading' | 'to read'
}

export const readingPage = {
  title: 'Reading List',
  description: 'the forever backlog',
}

/** Accept numeric or quoted years so the JSON stays easy to edit by hand. */
export function parseBooks(value: unknown): Book[] {
  if (!Array.isArray(value)) throw new Error('books.json must contain an array of books.')

  return value.map((entry: unknown, index) => {
    const label = `Book ${index + 1}`
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      throw new Error(`${label} must be an object.`)
    }
    const record = entry as Record<string, unknown>
    const fields = ['bookName', 'bookAuthor', 'yearReading']
    if (Object.keys(record).length !== fields.length || !fields.every((field) => Object.hasOwn(record, field))) {
      throw new Error(`${label} must have exactly bookName, bookAuthor, and yearReading.`)
    }
    const { bookName, bookAuthor, yearReading } = record
    if (typeof bookName !== 'string' || !bookName.trim() || typeof bookAuthor !== 'string' || !bookAuthor.trim()) {
      throw new Error(`${label} needs a nonempty bookName and bookAuthor.`)
    }
    const year = typeof yearReading === 'string' ? yearReading.trim().toLowerCase() : yearReading
    if (year !== 'currently reading' && year !== 'to read' && ((typeof year !== 'string' && typeof year !== 'number') || !/^[1-9]\d{3}$/.test(String(year)))) {
      throw new Error(`${label}: yearReading must be a four-digit year, "currently reading", or "to read".`)
    }
    return {
      bookName: bookName.trim(),
      bookAuthor: bookAuthor.trim(),
      yearReading: year === 'currently reading' || year === 'to read' ? year : Number(year),
    }
  })
}
