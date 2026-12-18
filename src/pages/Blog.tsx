import { articles, blog } from '../content/writing'
import { PageHeading, Placeholder } from '../components/Content'

export default function Blog() {
  return (
    <>
      <PageHeading title={blog.title} description={blog.description} placeholder={blog.placeholder} />
      {articles.length ? <div className="entry-list">{articles.map((article) => <article className="list-entry" key={article.slug}><p className="meta">{article.date || 'Undated draft'}</p><h2><a href={`#/blog/${article.slug}`}>{article.title}</a> {article.placeholder && <Placeholder />}</h2><p>{article.description} <a href={`#/blog/${article.slug}`} aria-label={`Read ${article.title}`}>→</a></p></article>)}</div> : <p>No posts yet.</p>}
    </>
  )
}
