import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { ProjectItem } from '../types/portfolio';
import { ProjectPoster } from './ProjectArt';

export const wrap = (value: number, length: number) => ((value % length) + length) % length;

// Project each portrait onto a concave strip. Both edges follow the same
// curve as their neighbours, including while crossing the centre.
function projection(distance: number, width: number) {
  const edge = (t: number) => ({
    x: width * (.133 * t + .0038 * t ** 3),
    height: width * (.185 + .014 * t ** 2),
  });
  const l = edge(distance - .465);
  const r = edge(distance + .465);
  const w = width * .135;
  const q = (l.height - r.height) / (r.height + l.height);
  const left = l.x * (1 - q);
  const right = r.x * (1 + q);
  const sx = (right - left) / w;
  const sy = l.height * (1 - q) / (w * 1.5);
  return `translate(-50%,-50%) matrix3d(${sx},0,0,${2*q/w},0,${sy},0,0,0,0,1,0,${(right+left)/2},0,0,1)`;
}

interface RibbonProps {
  items: ProjectItem[];
  target: number;
  reduced: boolean;
  select: (index: number) => void;
  open: (index: number) => void;
}

export function ProjectRibbon({ items, target, reduced, select, open }: RibbonProps) {
  const strip = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [position, setPosition] = useState(target);
  const current = useRef(target);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; start: number; origin: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(strip.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (dragging) return;
    const start = current.current;
    if (start === target) return;
    if (reduced) {
      current.current = target;
      setPosition(target);
      return;
    }
    let frame = 0;
    const begin = performance.now();
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - begin) / 720));
      current.current = start + (target - start) * (1 - (1 - t) ** 4);
      setPosition(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced, dragging]);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    moved.current = false;
    drag.current = { id: e.pointerId, start: e.clientX, origin: current.current };
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const delta = d.start - e.clientX;
    if (!moved.current && Math.abs(delta) < 6) return;
    if (!moved.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      moved.current = true;
      setDragging(true);
    }
    current.current = d.origin + delta / (width * .15);
    setPosition(current.current);
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    if (moved.current) select(Math.round(current.current));
    setDragging(false);
  }

  const middle = Math.round(position);
  return (
    <div className="ribbon-window" data-scroll>
      <div ref={strip} className="ribbon-track" onPointerDown={down} onPointerMove={move}
        onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={e => { if (e.target === e.currentTarget) release(e); }}
        onPointerLeave={() => { if (!moved.current) drag.current = null; }}>
        {width > 0 && Array.from({ length: 9 }, (_, i) => {
          const slot = middle + i - 4;
          const distance = slot - position;
          const project = items[wrap(slot, items.length)];
          const cover = project.coverUrl?.trim();
          return (
            <button type="button" key={slot} tabIndex={-1} aria-label={`Open ${project.title}`}
              className="ribbon-panel" style={{ transform: projection(distance, width) }}
              onClick={e => { if (!moved.current || !e.detail) open(slot); }}>
              <span className="ribbon-art">
                <ProjectPoster project={project} variant={wrap(Math.floor(slot / items.length), 3)} />
                {cover && <img key={cover} src={cover} alt="" draggable={false}
                  onError={e => { e.currentTarget.hidden = true; }} />}
              </span>
              {cover && <span className="ribbon-label">{project.title}</span>}
            </button>
          );
        })}
        <div className="ribbon-beam" aria-hidden="true" />
      </div>
    </div>
  );
}
