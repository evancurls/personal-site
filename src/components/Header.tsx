import { profile } from '../content/profile'

export function ProfileName() {
  const [firstName, ...lastName] = profile.name.split(' ')
  return <><span className="first-name">{firstName}</span>{' '}<span className="last-name">{lastName.join(' ')}</span></>
}

export default function Header({ path }: { path: string }) {
  return (
    <header className="site-header">
      <a className="site-name" href="#/"><ProfileName /></a>
      <nav aria-label="Main navigation" className="inline-nav">
        {[
          ['/', 'Home'], ['/projects', 'Projects'], ['/experience', 'Experience'], ['/reading', 'Reading'], ['/spotify', 'Spotify'], ['/steam', 'Steam'],
        ].map(([href, label]) => (
          <a key={href} href={`#${href}`} aria-current={path === href || (href !== '/' && path.startsWith(`${href}/`)) ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  )
}
