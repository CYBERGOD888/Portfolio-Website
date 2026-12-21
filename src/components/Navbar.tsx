import { useEffect, useState } from 'react';
import { Menu, X, Sun, Moon, SlidersHorizontal, Eye } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface NavbarProps {
  data: PortfolioData;
  previewMode: boolean;
  onToggleTheme: () => void;
  onOpenCustomizer: () => void;
  onTogglePreview?: () => void;
}

export function Navbar({
  data,
  previewMode,
  onToggleTheme,
  onOpenCustomizer,
  onTogglePreview,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [current, setCurrent] = useState('#top');
  useEffect(() => setImgError(false), [data.hero.avatarUrl]);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    function sync() {
      const reachedEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const visible = sections.filter(el => reachedEnd || el.getBoundingClientRect().top < innerHeight * .32);
      setCurrent('#' + (visible[visible.length - 1]?.id ?? 'top'));
    }
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [data.sections]);

  const navLinks = [
    { label: 'Home', href: '#top' },
    data.sections.about && { label: 'About', href: '#about' },
    data.sections.skills && { label: 'Skills', href: '#skills' },
    data.sections.projects && { label: 'Projects', href: '#projects' },
    data.sections.experience && { label: 'Experience', href: '#experience' },
    data.sections.contact && { label: 'Contact', href: '#contact' },
  ].filter(Boolean) as { label: string; href: string }[];

  const initials = data.hero.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const showAvatar = Boolean(data.hero.avatarUrl) && !imgError;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand">
          <span className={`brand-badge ${showAvatar ? 'has-avatar' : ''}`}>
            {data.hero.avatarUrl === './default-pfp.svg' ? (
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <path d="M1 28 15 4h6L7 28zm12 0 10-17 12 21h-7l-5-9-3 5z" fill="currentColor" />
              </svg>
            ) : showAvatar ? (
              <img
                src={data.hero.avatarUrl}
                alt={data.hero.name}
                className="brand-avatar"
                onError={() => setImgError(true)}
              />
            ) : (
              initials || 'P'
            )}
          </span>
          <span className="brand-name">{data.hero.name || 'Portfolio'}</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="nav-link" aria-current={current === link.href ? 'location' : undefined}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${data.theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${data.theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {data.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {import.meta.env.DEV && onTogglePreview && <button
            type="button"
            className="icon-btn"
            onClick={onTogglePreview}
            aria-label={previewMode ? 'Exit preview mode' : 'Preview mode'}
            title={previewMode ? 'Exit preview mode' : 'Clean preview mode'}
          >
            <Eye size={18} />
          </button>}

          {import.meta.env.DEV && !previewMode && (
            <button
              type="button"
              className="btn btn-primary btn-sm btn-pill customize-trigger"
              onClick={onOpenCustomizer}
            >
              <SlidersHorizontal size={15} />
              <span>Customize</span>
            </button>
          )}

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-nav-link"
              aria-current={current === link.href ? 'location' : undefined}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          {import.meta.env.DEV && !previewMode && (
            <button
              type="button"
              className="btn btn-primary mobile-customize-btn"
              onClick={() => {
                setMobileOpen(false);
                onOpenCustomizer();
              }}
            >
              <SlidersHorizontal size={16} />
              <span>Customize Portfolio</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
