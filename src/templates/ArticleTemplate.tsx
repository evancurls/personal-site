import { profile } from '../content/profile'
import type { Article } from '../content/types'
import { ContentSections, PageHeading } from '../components/Content'

/** Reusable article layout. The editable copy lives in src/content/writing.ts. */
export default function ArticleTemplate({ article }: { article: Article }) {
  return (
    <article>
      <p className="back-link"><a href="#/writing">← All writing</a></p>
      <PageHeading title={article.title} description={article.description} placeholder={article.placeholder}>
        {article.date && <p className="meta"><time dateTime={article.date}>{new Date(`${article.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</time></p>}
      </PageHeading>
      <ContentSections sections={article.sections} />
      <p className="end-note">Thanks for reading. <a href={`mailto:${profile.email}`}>Get in touch ↗</a></p>
    </article>
  )
}
