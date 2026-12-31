import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X, Sun, Moon, SlidersHorizontal, Eye, ArrowUpRight } from 'lucide-react';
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
  const [current, setCurrent] = useState('#top');
  const nav = useRef<HTMLElement>(null);
  const glass = data.liquidGlass !== false;

  useLayoutEffect(() => {
    const links = nav.current;
    if (!glass || !links) return;
    const lens = links.querySelector<HTMLElement>('.nav-lens')!;
    const place = () => {
      const link = links.querySelector<HTMLElement>(':focus-visible')
        ?? links.querySelector<HTMLElement>('.nav-link:hover')
        ?? links.querySelector<HTMLElement>('[aria-current]');
      lens.style.opacity = link ? '1' : '0';
      if (!link) return;
      lens.style.width = link.offsetWidth + 'px';
      lens.style.transform = `translateX(${link.offsetLeft}px)`;
    };
    const observer = new ResizeObserver(place);
    links.querySelectorAll('a').forEach(link => observer.observe(link));
    const events = ['pointerover', 'pointerleave', 'focusin', 'focusout'];
    events.forEach(event => links.addEventListener(event, place));
    place();
    return () => {
      observer.disconnect();
      events.forEach(event => links.removeEventListener(event, place));
    };
  }, [glass, current, data.sections, previewMode]);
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

  return (
    <header className="navbar">
      <div className="container navbar-inner page-grid glass-pane">
        <a href="#top" className="brand" aria-label={data.hero.name || 'Portfolio'} onClick={() => setMobileOpen(false)}>
          {initials === 'PM' ? (
            <svg width="54" height="32" viewBox="0 0 54 32" fill="currentColor" aria-hidden="true">
              <g transform="translate(6 2) skewX(-12)">
                <path fillRule="evenodd" d="M0 28V0h12.5C19 0 23 3.6 23 10s-4.5 10.3-11 10.3H7.5V28zm7.5-14h4.3c5 0 5-7.7 0-7.7H7.5z" />
                <path d="M24 28V0h6.7l6.1 10.7L42.8 0h6.7v28h-7V11.7L36.8 22h-.3L31 11.7V28Z" />
              </g>
            </svg>
          ) : initials || 'P'}
        </a>

        <nav className="nav-links" aria-label="Primary" ref={nav}>
          {glass && <span className="nav-lens" aria-hidden="true" />}
          {navLinks.filter(link => link.href !== '#contact' || !previewMode).map((link) => (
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
          {data.sections.contact && previewMode && (
            <a className="nav-contact glass-control" href="#contact" aria-current={current === '#contact' ? 'location' : undefined}>
              Contact <ArrowUpRight size={16} />
            </a>
          )}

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
        <div className="mobile-drawer glass-pane">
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
