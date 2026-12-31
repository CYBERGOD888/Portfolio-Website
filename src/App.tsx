import { useEffect, useState, type CSSProperties } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { publicPortfolio } from './data/publicPortfolio';
import type { PortfolioData } from './types/portfolio';
import './career.css';
import './scroll.css';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsAndAbout } from './components/StatsAndAbout';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ContactSection } from './components/ContactSection';
import type { CustomizerTab } from './components/CustomizerDrawer';
import { CursorEffect } from './components/CursorEffect';
import { ScrollProgress } from './components/ScrollProgress';
import './layout.css';
import { useGlassHighlights } from './hooks/useGlassHighlights';
import './glass.css';

function accentForeground(hex: string) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return r * .2126 + g * .7152 + b * .0722 > .179 ? '#070705' : '#fff';
}

export function App() {
  const [theme, setTheme] = useState(publicPortfolio.theme);
  return <Portfolio data={{ ...publicPortfolio, theme }}
    onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />;
}

interface PortfolioProps {
  data: PortfolioData;
  onToggleTheme: () => void;
  onTogglePreview?: () => void;
  edit?: (tab: CustomizerTab) => void;
}

export function Portfolio({ data, onToggleTheme, onTogglePreview, edit }: PortfolioProps) {
  const previewMode = !edit;
  const glass = data.liquidGlass !== false;
  const shell = useGlassHighlights(glass);
  const glassStyle = {
    '--glass-blur': `${data.hero.glassBlur ?? 24}px`,
    '--glass-tint': data.hero.glassTintOpacity ?? .48,
  } as CSSProperties;
  useEffect(() => {
    document.title = [data.hero.name, data.hero.role].filter(Boolean).join(' — ') || 'Portfolio';
  }, [data.hero.name, data.hero.role]);
  useEffect(() => {
    document.documentElement.dataset.theme = data.theme;
    document.documentElement.style.setProperty('--accent', data.accentColor);
    document.documentElement.style.setProperty('--on-accent', accentForeground(data.accentColor));
  }, [data.theme, data.accentColor]);

  useEffect(() => {
    // The browser may try to follow the initial fragment before React mounts.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <div ref={shell} className={glass ? 'app-shell liquid-glass' : 'app-shell'} style={glassStyle}>
      <ScrollProgress />
      <CursorEffect style={data.cursorStyle ?? 'ring'} />
      <Navbar
        data={data}
        previewMode={previewMode}
        onToggleTheme={onToggleTheme}
        onOpenCustomizer={() => edit?.('hero')}
        onTogglePreview={onTogglePreview}
      />

      <main>
        <Hero
          data={data}
          previewMode={previewMode}
          onEditHero={() => edit?.('hero')}
        />

        <StatsAndAbout data={data} />

        {data.sections.skills && <SkillsSection skills={data.skills} title={data.skillsTitle}
          motion={data.skillsMotion} edit={edit && (() => edit('skills'))} />}

        {data.sections.projects && (
          <ProjectsSection
            projects={data.projects}
            hero={data.hero}
            previewMode={previewMode}
            onManageProjects={() => edit?.('projects')}
          />
        )}

        {data.sections.experience && (
          <ExperienceSection experience={data.experience} title={data.experienceTitle}
            motion={data.experienceMotion} edit={edit && (() => edit('experience'))} />
        )}

        {data.sections.contact && <ContactSection data={data} />}
      </main>

      <footer className="footer" data-scroll>
        <div className="container footer-inner scroll-in">
          <span>&copy; {new Date().getFullYear()} {data.hero.name || 'Portfolio'}</span>
          <a href="#top">Back to top ↑</a>
          {import.meta.env.DEV && !previewMode && (
            <button
              type="button"
              className="footer-edit-link"
              onClick={() => edit?.('hero')}
            >
              <SlidersHorizontal size={14} />
              <span>Customize site</span>
            </button>
          )}
        </div>
      </footer>

    </div>
  );
}

export default App;
