import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon, IconSprite } from './Icons';
import { DEFAULT_LOGO } from '../../../lib/brand';

/**
 * Moldura do painel — estrutura e classes do ficheiro aprovado.
 *
 * A ordem dos elementos é a do ficheiro: marca, selector de workspace,
 * navegação com rótulos de grupo e um ramo expansível, separador, bloco
 * inferior e rodapé. Os destinos é que são os da Dany, porque o ficheiro
 * navegava para campanhas e eventos que este negócio não tem.
 */
interface ShellProps {
  email: string;
  displayName: string;
  businessName: string;
  photo?: string | null;
  onLogout: () => void;
  onHelp: () => void;
  children: React.ReactNode;
}

const initials = (name: string) =>
  name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => [...w][0]).join('').toUpperCase() || 'AD';

export default function AdminShell({
  email, displayName, businessName, photo, onLogout, onHelp, children,
}: ShellProps) {
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => { setNavOpen(false); }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setNavOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const is = (path: string, exact = false) =>
    exact ? pathname === path || pathname === `${path}/` : pathname.startsWith(path);

  return (
    <div className={`adm${navOpen ? ' nav-open' : ''}`}>
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>

      <div className="app">
        <aside className="sidebar" aria-label="Main navigation">
          <Link className="brand" to="/admin/dashboard/settings" aria-label="Panel home">
            <span className="brand-symbol"><img src={DEFAULT_LOGO} alt="" /></span>
            <span>
              <span className="brand-name">Dany<span style={{ color: '#74a1ff' }}>.</span></span>
              <span className="brand-sub">CLEAN PRO ADMIN</span>
            </span>
          </Link>

          <Link className="workspace-switch" to="/admin/dashboard/settings" aria-label="Edit business details">
            <span className="workspace-symbol">{initials(businessName).slice(0, 1)}</span>
            <span className="workspace-copy"><strong>{businessName}</strong><small>Owner</small></span>
            <Icon name="chevron" />
          </Link>

          <nav className="nav-scroll">
            <p className="nav-label">YOUR SITE</p>
            <Link className={`nav-link${is('/admin/dashboard/settings') ? ' active' : ''}`} to="/admin/dashboard/settings">
              <Icon name="settings" />Logo and photos
            </Link>
            <Link className={`nav-link${is('/admin/dashboard/gallery') ? ' active' : ''}`} to="/admin/dashboard/gallery">
              <Icon name="card" />Gallery
            </Link>
            <Link className={`nav-link${is('/admin/dashboard/reviews') ? ' active' : ''}`} to="/admin/dashboard/reviews">
              <Icon name="tag" />Reviews
            </Link>
            <a className="nav-link" href="/" target="_blank" rel="noreferrer">
              <Icon name="globe" />View the site
            </a>

            <div className="nav-separator" />
            <p className="nav-label">ACCOUNT</p>
            <Link className={`nav-link${is('/admin/dashboard/team') ? ' active' : ''}`} to="/admin/dashboard/team">
              <Icon name="shield" />Who can sign in
            </Link>
          </nav>

          <div className="sidebar-bottom">
            <button className="nav-link" onClick={onHelp}>
              <Icon name="help" />Help<Icon name="right" className="icon" style={{ marginLeft: 'auto', width: 12 }} />
            </button>
            <button className="nav-link" onClick={onLogout}>
              <Icon name="user" />Sign out
            </button>
            <div className="sidebar-foot">
              <span className="status-dot" aria-hidden="true" />Your workspace<span style={{ marginLeft: 'auto' }}>v1.0</span>
            </div>
          </div>
        </aside>

        {navOpen && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setNavOpen(false)} />}

        <div className="shell">
          <header className="topbar">
            <button className="icon-button menu-button" aria-label="Open menu" aria-expanded={navOpen}
                    onClick={() => setNavOpen(true)}><Icon name="menu" /></button>

            <div className="topbar-right">
              <button className="icon-button" aria-label="Panel shortcuts" title="Panel shortcuts" onClick={onHelp}>
                <Icon name="help" />
              </button>

              <span className="topbar-divider" aria-hidden="true" />

              <Link className="profile-button" to="/admin/dashboard/settings" aria-label="Your account">
                <span className="avatar avatar-small">
                  {photo ? <img src={photo} alt="" /> : initials(displayName)}
                </span>
                <span><strong>{displayName}</strong><small>{email}</small></span>
                <Icon name="chevron" />
              </Link>
            </div>
          </header>

          <main className="content" id="main">{children}</main>
        </div>
      </div>
    </div>
  );
}
