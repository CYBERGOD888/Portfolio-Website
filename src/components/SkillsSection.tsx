import { useRef, useState, type CSSProperties } from 'react';
import { Atom, Boxes, Braces, Code2, Container, Database, Figma, GitBranch, Network, Pencil, Server, Terminal, Wind } from 'lucide-react';
import type { SkillItem } from '../types/portfolio';

interface SkillsSectionProps {
  skills: SkillItem[];
  title?: string;
  motion?: boolean;
  edit?: () => void;
}

const symbols: Record<string, typeof Atom> = {
  typescript: Braces, reactjs: Atom, react: Atom, nextjs: Terminal,
  tailwindcss: Wind, nodejs: Server, postgresql: Database, graphql: Network,
  docker: Container, gitcicd: GitBranch, figma: Figma,
};
function symbol(skill: SkillItem) {
  return symbols[skill.name.toLowerCase().replace(/[^a-z0-9]/g, '')] ??
    (/backend/i.test(skill.category) ? Boxes : Code2);
}

export function SkillsSection({ skills, title, motion = true, edit }: SkillsSectionProps) {
  const [filter, setFilter] = useState<string | null>(null);
  const [choice, setChoice] = useState('');
  const core = useRef<HTMLDivElement>(null);
  const categories = Array.from(new Set(skills.map(s => s.category).filter(Boolean)));
  const active = filter && categories.includes(filter) ? filter : null;
  const visible = active ? skills.filter(s => s.category === active) : skills;
  const selected = visible.find(s => s.id === choice) ?? visible[0];
  const SelectedIcon = selected && symbol(selected);
  const satellites = visible.filter(s => s !== selected).slice(0, 10);
  const rings = satellites.length > 6 ? [satellites.slice(0, 4), satellites.slice(4)] : [satellites];
  return (
    <section id="skills" className={`section tech-section ${motion ? '' : 'motion-off'}`}>
      <div className="container">
        <div className="section-header-row page-grid" data-scroll>
          <div className="scroll-in">
            <span className="section-eyebrow">What I use</span>
            <h2 className="section-title">{title?.trim() || 'Skills & Tools'}</h2>
          </div>
          <div className="filter-pills scroll-in glass-pane" role="group" aria-label="Filter skills by category">
            {[null, ...categories].map(cat => (
              <button key={cat ?? ''} type="button" aria-pressed={active === cat}
                className={`filter-pill ${active === cat ? 'active' : ''}`}
                onClick={() => { setFilter(cat); setChoice(''); }}>
                {cat ?? 'All'}
              </button>
            ))}
            {import.meta.env.DEV && edit && <button className="icon-btn" aria-label="Edit skills" title="Edit skills" onClick={edit}><Pencil size={15} /></button>}
          </div>
        </div>
        {selected ? <div className="skill-console page-grid">
          <div className="skill-space" data-scroll>
            <div className="skill-system" role="group" aria-label="Skill orbit">
              {rings.map((ring, r) => (
                <div className={`skill-ring ${rings.length === 2 && r === 0 ? 'inner' : ''}`} key={r}>
                  {ring.map((skill, i) => {
                    const Icon = symbol(skill);
                    const angle = i * 2 * Math.PI / ring.length;
                    return <button type="button" key={skill.id} className="satellite glass-control" title={skill.name}
                      aria-label={`Select ${skill.name}`} onClick={e => {
                        setChoice(skill.id);
                        if (e.detail === 0) core.current?.focus({ preventScroll: true });
                      }} style={{
                      left: 50 + Math.cos(angle) * 50 + '%', top: 50 + Math.sin(angle) * 50 + '%',
                    }}><Icon /></button>;
                  })}
                </div>
              ))}
              <div className="skill-core" ref={core} tabIndex={-1} role="img" aria-label={selected.name}><SelectedIcon key={selected.id} /></div>
            </div>
            <div className="skill-readout" aria-live="polite" key={selected.id}>
              <strong>{selected.name}</strong>
              <p>{selected.note?.trim() || selected.category}</p>
            </div>
          </div>
          <div className="skill-list" key={active} role="group" aria-label="Explore a skill" data-scroll>
            {visible.map((skill,i) => {
              const Icon = symbol(skill);
              return <button key={skill.id} className="skill-choice scroll-in" aria-pressed={skill === selected}
                style={{ '--stagger': Math.min(i * .1, .9) } as CSSProperties}
                onClick={() => setChoice(skill.id)}>
                <Icon size={22} />
                <span><strong>{skill.name}</strong><small>{skill.category}</small></span>
              </button>;
            })}
          </div>
        </div> : <p className="project-desc">No skills added yet.</p>}
      </div>
    </section>
  );
}
