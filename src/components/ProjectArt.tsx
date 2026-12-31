import { Activity, Cloud, Code2, Layers3, Star } from 'lucide-react';
import { memo, useId } from 'react';
import type { HeroConfig, ProjectItem } from '../types/portfolio';

function projectKind(project: ProjectItem) {
  const type = project.title.toLowerCase();
  const chart = /analytics|dashboard/.test(type);
  const design = /prism|design/.test(type);
  const notes = /note|sync/.test(type);
  const Icon = chart ? Activity : design ? Layers3 : notes ? Cloud : Code2;
  return { chart, design, notes, Icon, portfolio: type.includes('portfolio') };
}

// Six views of the same site. Reuse the editor's images and palette instead
// of duplicating the artwork in the saved project or fetching more images.
function PortfolioPrint({ hero, view }: { hero: HeroConfig; view: number }) {
  const initials = hero.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('');
  return (
    <span className={`portfolio-print print-${view}`} aria-hidden="true">
      {(view === 1 || view === 3 || view === 5) && hero.backgroundImageUrl &&
        <img className="print-landscape" alt="" src={hero.backgroundImageUrl} draggable={false}
          onError={e => { e.currentTarget.hidden = true; }} />}
      {(view === 0 || view === 4) && hero.avatarUrl &&
        <img className="print-photo" alt="" src={hero.avatarUrl} draggable={false}
          onError={e => { e.currentTarget.hidden = true; }} />}
      {view === 3 && <b>{initials}</b>}
      <svg viewBox="0 0 200 300" stroke="currentColor" fill="none" preserveAspectRatio="xMidYMid slice">
        {view === 2 ? (
          <g transform="rotate(-32 100 150)">
            {Array.from({ length: 30 }, (_, i) => (
              <ellipse key={i} cx={100} cy={72 + i * 5.3} rx={94 - 46 * Math.sin(i / 29 * Math.PI)} ry={47} />
            ))}
            <circle cx="101" cy="150" r="27" fill="var(--accent)" stroke="none" />
          </g>
        ) : view === 1 || view === 5 ? (
          <g transform={view === 5 ? 'translate(-40 -16)' : ''}>
            <circle cx="100" cy="98" r="35" stroke="none" fill="var(--accent)" />
            <circle cx="100" cy="98" r="44" strokeDasharray="1 3" />
            <ellipse cx="100" cy="98" rx="90" ry="12" transform="rotate(-25 100 98)" />
          </g>
        ) : (
          <g transform="rotate(-28 100 150)">
            <ellipse cx="100" cy="150" rx="156" ry="56" />
            <path d="M126 201q19 0 19-19 0 19 19 19-19 0-19 19 0-19-19-19Z" fill="currentColor" />
          </g>
        )}
      </svg>
    </span>
  );
}

interface ArtProps { project: ProjectItem; hero: HeroConfig }

export const ProjectPoster = memo(function ProjectPoster({ project, hero, variant }: ArtProps & { variant: number }) {
  const { chart, design, notes, portfolio, Icon } = projectKind(project);
  const id = useId();
  if (portfolio) return <PortfolioPrint hero={hero} view={variant} />;
  const angle = variant % 3;
  const glass = `url(#${id})`;
  return (
    <span className="project-poster" aria-hidden="true">
      <svg viewBox="0 0 200 300" fill="none">
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
            <stop stopColor="white" />
            <stop offset=".32" stopColor="var(--accent)" />
            <stop offset=".72" stopColor="var(--accent)" stopOpacity=".35" />
            <stop offset="1" stopColor="var(--text)" />
          </linearGradient>
        </defs>
        <g stroke="var(--ink)" opacity=".25">
          <circle cx="100" cy="128" r="80" strokeDasharray="1 4" />
          <ellipse cx="100" cy="128" rx="121" ry="46" transform={`rotate(${[-28,26,-48][angle]} 100 128)`} />
        </g>
        <g transform={`rotate(${[0,-10,9][angle]} 100 128)`} stroke="var(--ink)" strokeLinejoin="round">
          {chart ? [32,64,47,92,70,117].map((h,i) => (
            <g key={i} transform={`translate(${32+i*23} ${186-h})`}>
              <path fill={glass} d={`M0 0l9 -5 10 5v${h}l-10 5 -9 -5Z`} />
              <path fill="#fff8" d="M0 0l9 -5 10 5 -10 5Z" />
              <path d={`M9 5v${h}`} stroke="#ffffff90" />
            </g>
          )) : design ? [42,21,0,-21].map(y => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path d="M26 117v7l74 40 74-40v-7" fill="var(--surface-2)" />
              <path d="M26 117 100 77 174 117 100 157Z" fill={glass} />
              <path d="m26 117 74 40 74-40" stroke="#ffffffba" strokeWidth="2" />
            </g>
          )) : notes ? [18,12,6,0].map(y => (
            <path key={y} transform={`translate(${y/2} ${y})`} fill={glass}
              d="M61 162a31 31 0 0 1-4-62 41 41 0 0 1 79 8 27 27 0 0 1 0 54Z" />
          )) : <Code2 x={36} y={64} width={128} height={128} stroke={glass} />}
        </g>
        <Icon x={16} y={16} width={18} height={18} stroke="var(--ink)" />
      </svg>
      <strong>{project.title}</strong>
    </span>
  );
});

export function ProjectArt({ project, hero }: ArtProps) {
  const { chart, design, portfolio, Icon } = projectKind(project);
  return (
    <div className="project-cover" style={{ background: project.gradient }} aria-hidden="true">
      {portfolio ? <PortfolioPrint hero={hero} view={3} /> : <div className="art-window">
        <div className="art-bar"><i /><i /><i /></div>
        <div className="art-brand"><Icon size={18} />{project.title}</div>
        {chart ? (
          <svg viewBox="0 0 240 70" fill="none" strokeWidth="2">
            <path d="M0 18H240M0 36H240M0 54H240" stroke="var(--border)" />
            <path d="M0 52L23 42 32 47 48 27 78 42 103 33 130 41 154 21 180 24 207 7 227 16 240 4" stroke="var(--accent)" />
            <path d="M0 61L25 54 52 58 80 43 100 51 118 43 142 53 173 31 191 38 222 21 240 24" stroke="var(--ink)" />
          </svg>
        ) : design ? (
          <div className="swatches">{[100,80,60,40,20].map(n =>
            <i key={n} style={{ background: `color-mix(in srgb, var(--accent) ${n}%, white)` }} />)}</div>
        ) : (
          <div className="art-lines"><i /><i /><i /><i /></div>
        )}
      </div>}
      {project.featured && <span className="featured-tag"><Star size={12} /> Featured</span>}
      {project.coverUrl?.trim() && <img className="detail-cover" src={project.coverUrl} alt=""
        onError={e => { e.currentTarget.hidden = true; }} />}
    </div>
  );
}
