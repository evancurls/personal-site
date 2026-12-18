import type { SimplePage } from '../content/types'
import { ContentSections, PageHeading } from '../components/Content'

/** Reusable personal page layout. Add another object in src/content/pages.ts. */
export default function SimplePageTemplate({ page }: { page: SimplePage }) {
  return (
    <article>
      <PageHeading title={page.title} description={page.description} placeholder={page.placeholder} />
      <ContentSections sections={page.sections} />
    </article>
  )
}
