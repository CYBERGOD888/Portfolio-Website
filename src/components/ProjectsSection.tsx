import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Github, Pencil, X, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { ProjectArt } from './ProjectArt';
import { ProjectRibbon, wrap } from './ProjectRibbon';
import type { HeroConfig, ProjectItem } from '../types/portfolio';
import './projects.css';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  hero: HeroConfig;
  previewMode: boolean;
  onManageProjects: () => void;
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function ProjectsSection({
  projects,
  hero,
  previewMode,
  onManageProjects,
}: ProjectsSectionProps) {
  const [featured, setFeatured] = useState(false);
  const items = featured ? projects.filter(p => p.featured) : projects;
  const [target, setTarget] = useState(0);
  const [hover, setHover] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const count = items.length;
  const index = count ? wrap(target, count) : 0;
  const selected = items[index];
  const navigate = (by: number) => setTarget(t => t + by);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting),
      { threshold: .25 });
    observer.observe(section.current!);
    media.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  function open(slot: number) {
    setTarget(slot);
    setViewing(true);
    dialog.current?.showModal();
  }

  const positions = count >= 3 ? [-1, 0, 1] : count === 2 ? [-index, 1-index] : [0];

  return (
    <section id="projects" ref={section} aria-label="Projects" aria-roledescription="carousel"
      className={`section showcase ${visible ? 'in-view' : ''}`}
      onFocus={e => setKeyboardFocus(e.target.matches(':focus-visible'))}
      onBlur={() => setKeyboardFocus(false)}
      onKeyDown={e => {
        if (count && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          setKeyboardFocus(true);
          navigate(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      <div className="showcase-tools">
        {(projects.length > 1 || featured) && <button type="button" aria-pressed={featured} onClick={() => {
          setTarget(0);
          setFeatured(!featured);
        }}><Star size={14} />Featured</button>}
        {import.meta.env.DEV && !previewMode && <button type="button" onClick={onManageProjects}><Pencil size={13} />Edit Projects</button>}
      </div>
      {selected ? <>
        <div className="showcase-intro container page-grid" data-scroll>
          <p className="section-eyebrow showcase-kicker scroll-in">Selected work {count > 1 &&
            <span>{String(index+1).padStart(2,'0')} / {String(count).padStart(2,'0')}</span>}</p>
          <div className="showcase-stack scroll-in" aria-live={reduced ? 'polite' : 'off'}>
            {items.map(item => (
              <div key={item.id} className="showcase-copy" aria-hidden={selected !== item}>
                <h2>{item.title}</h2>
                <p>{item.caption?.trim() || item.description}</p>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-primary showcase-link scroll-in" onClick={() => open(target)}>
            View Project <ArrowRight size={17} />
          </button>
        </div>
        <div onPointerMove={e => { if (!hover && e.pointerType === 'mouse') setHover(true); }}
          onPointerLeave={() => setHover(false)}>
          <ProjectRibbon key={String(featured)} items={items} hero={hero} target={target} reduced={reduced}
            paused={hover || keyboardFocus || viewing} select={setTarget} open={open} />
        </div>
        <div className="showcase-controls" data-scroll>
          <button type="button" className="gallery-arrow glass-control" aria-label={count > 1 ? 'Previous project' : 'Previous cover'} onClick={() => navigate(-1)}>
            <ChevronLeft size={19} />
          </button>
          <div className="project-picks scroll-in">
            {positions.map(offset => {
              const item = items[wrap(target + offset, count)];
              return (
                <button key={item.id} type="button" aria-current={offset === 0 ? 'true' : undefined}
                  onClick={() => offset ? navigate(offset) : open(target)}>
                  {(count > 1 || !item.tags.length) && <strong>{item.title}</strong>}
                  {!!item.tags.length && <span>{item.tags.slice(0, 3).join(' · ')}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" className="gallery-arrow glass-control" aria-label={count > 1 ? 'Next project' : 'Next cover'} onClick={() => navigate(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      </> : <div className="showcase-empty" data-scroll>
        <h2 className="scroll-in">{featured ? 'No featured projects' : 'No projects yet'}</h2>
        {featured && <button className="btn btn-primary showcase-link" onClick={() => setFeatured(false)}>Show all projects</button>}
      </div>}
      <dialog ref={dialog} className="project-dialog glass-pane" aria-label="Project gallery"
        onClose={() => setViewing(false)}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {selected && <article>
          <ProjectArt key={selected.id} project={selected} hero={hero} />
          <button className="icon-btn close-gallery" aria-label="Close gallery" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
          <ProjectBody project={selected} />
          {count > 1 && <div className="gallery-controls">
            <button className="icon-btn" aria-label="Previous project" onClick={() => navigate(-1)}><ChevronLeft size={18} /></button>
            <span aria-live="polite">{index + 1} / {count}</span>
            <button className="icon-btn" aria-label="Next project" onClick={() => navigate(1)}><ChevronRight size={18} /></button>
          </div>}
        </article>}
      </dialog>
    </section>
  );
}

function ProjectBody({ project }: { project: ProjectItem }) {
  return (
    <div className="project-body">
      <h3 className="project-title">{project.title}</h3>
      <p className="project-desc">{project.description}</p>

      <div className="project-tags">
        {project.tags.map((tag) => (
          <span key={tag} className="tag-chip">
            {tag}
          </span>
        ))}
      </div>

      <div className="project-links">
        {project.liveUrl && (
          <a
            href={normalizeUrl(project.liveUrl)}
            target="_blank"
            rel="noreferrer"
            className="project-link"
          >
            <ExternalLink size={15} />
            <span>Live Demo</span>
          </a>
        )}
        {project.repoUrl && (
          <a
            href={normalizeUrl(project.repoUrl)}
            target="_blank"
            rel="noreferrer"
            className="project-link"
          >
            <Github size={15} />
            <span>Source</span>
          </a>
        )}
      </div>
    </div>
  );
}

