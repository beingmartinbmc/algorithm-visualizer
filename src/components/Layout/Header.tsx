import { useState } from 'react';
import { CodeXml, Github, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  ['/problems', 'Problems'],
  ['/algorithms', 'Algorithms'],
  ['/data-structures', 'Data Structures'],
  ['/games', 'Games'],
  ['/git', 'Git'],
];

export default function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const active = pathname === '/' ? '/problems' :
    /^\/(traversals|sorting)/.test(pathname) ? '/algorithms' : '/' + pathname.split('/')[1];
  return (
    <header className="site-header" onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}>
      <div className="atlas-wrap">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <img src={import.meta.env.BASE_URL + 'atlas.svg'} width="33" height="33" alt="" />Algorithm Atlas
        </Link>
        <nav aria-label="Main" id="main-nav" className={open ? 'open' : ''}>
          {links.map(([url, name]) => (
            <Link key={url} to={url} onClick={() => setOpen(false)} aria-current={active === url ? 'page' : undefined}>{name}</Link>
          ))}
        </nav>
        <Link className="lab-link" to="/visualize-code" onClick={() => setOpen(false)} aria-current={active === '/visualize-code' ? 'page' : undefined}>
          <CodeXml size={18} /> Code Lab
        </Link>
        <a className="repo-link" href="https://github.com/beingmartinbmc/algorithm-visualizer" aria-label="View project on GitHub" target="_blank" rel="noreferrer"><Github size={20} /></a>
        <button className="menu-toggle" aria-controls="main-nav" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
