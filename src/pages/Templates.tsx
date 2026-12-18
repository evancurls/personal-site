import { PageHeading } from '../components/Content'

export default function Templates() {
  return (
    <>
      <PageHeading title="Page templates" description="Three simple starting points, sharing the same typography and layout." />
      <ul className="template-list">
        <li><a href="#/templates/article">Article template →</a><p>For essays, technical notes, and project journals.</p></li>
        <li><a href="#/templates/project">Project template →</a><p>For a problem, your contributions, and what you learned.</p></li>
        <li><a href="#/templates/page">Simple page template →</a><p>For a reading list, interests, tools, or a new personal page.</p></li>
      </ul>
      <p className="end-note">Each sample is marked as a placeholder. The included editing guide explains how to copy a template, add content, and adjust the site’s appearance.</p>
    </>
  )
}
