import { useState, type CSSProperties } from 'react';
import { ChevronDown, Pencil } from 'lucide-react';
import type { ExperienceItem } from '../types/portfolio';
import { Reveal } from './Reveal';

interface ExperienceSectionProps {
  experience: ExperienceItem[];
  title?: string;
  motion?: boolean;
  edit?: () => void;
}

export function ExperienceSection({ experience, title, motion = true, edit }: ExperienceSectionProps) {
  const [open, setOpen] = useState<string | null | undefined>();
  const active = open === null || experience.some(item => item.id === open) ? open : experience[0]?.id;
  return (
    <section id="experience" className={`section career-section ${motion ? '' : 'motion-off'}`}>
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">Career</span>
            <h2 className="section-title">{title?.trim() || 'Experience'}</h2>
          </div>
          {import.meta.env.DEV && edit && <button className="btn btn-secondary btn-sm" onClick={edit}><Pencil size={14} /> Edit experience</button>}
        </div>
        {!experience.length && <p className="project-desc">No roles added yet.</p>}
        <div className="career-track">
          {experience.map((item, i) => {
            const expanded = active === item.id;
            const tools = item.tools?.split(',').map(t => t.trim()).filter(Boolean);
            return <Reveal key={item.id} className="career-entry" delay={Math.min(i*85,340)}>
              <article className={expanded ? 'expanded' : ''} style={{ '--delay': Math.min(i*85,340)+'ms' } as CSSProperties}>
                <span className="career-period">{item.period}</span>
                <div className="career-panel">
                  <h3>
                    <button onClick={() => setOpen(expanded ? null : item.id)}
                      aria-expanded={expanded} aria-controls={`role-${item.id}`}>
                      <span className="company-mark" aria-hidden="true">{item.company.trim().slice(0,1).toUpperCase() || '•'}</span>
                      <span className="role-name">{item.role}<small>{item.company}</small></span>
                      <ChevronDown size={20} />
                    </button>
                  </h3>
                  <div id={`role-${item.id}`} className="role-details" aria-hidden={!expanded}>
                    <div>
                      <p>{item.description}</p>
                      {!!tools?.length && <div className="role-tools">{tools.map((tool,j) =>
                        <span key={j} className="tag-chip">{tool}</span>)}</div>}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>;
          })}
        </div>
      </div>
    </section>
  );
}
