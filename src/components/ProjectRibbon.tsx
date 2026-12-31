import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { HeroConfig, ProjectItem } from '../types/portfolio';
import { ProjectPoster } from './ProjectArt';

export const wrap = (value: number, length: number) => ((value % length) + length) % length;
const frameTime = 1000 / 60;
const slideTime = 6000;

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
  hero: HeroConfig;
  target: number;
  reduced: boolean;
  paused: boolean;
  select: (index: number) => void;
  open: (index: number) => void;
}

export function ProjectRibbon({ items, hero, target, reduced, paused, select, open }: RibbonProps) {
  const strip = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [middle, setMiddle] = useState(target);
  const [dragging, setDragging] = useState(false);
  const motion = useRef({
    width: 0, position: target, middle: target, selected: target,
    snap: null as { from: number; elapsed: number; duration: number } | null,
    resumeAt: 0,
  });
  const drag = useRef<{ id: number; start: number; origin: number; position: number } | null>(null);
  const moved = useRef(false);

  // Only recycle the outermost slot when the nearest card changes. Keep the
  // SVG artwork mounted and write just the projection on intermediate frames.
  function paint(position: number) {
    const state = motion.current;
    state.position = position;
    const nearest = Math.round(position);
    if (nearest !== state.middle) {
      state.middle = nearest;
      setMiddle(nearest);
    }
    if (!state.width) return;
    for (const child of strip.current!.children) {
      if (child instanceof HTMLButtonElement) {
        child.style.transform = projection(Number(child.dataset.slot) - position, state.width);
      }
    }
  }

  useLayoutEffect(() => {
    const node = strip.current!;
    const resize = new ResizeObserver(([entry]) => {
      motion.current.width = entry.contentRect.width;
      paint(motion.current.position);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
    });
    resize.observe(node);
    visibility.observe(node);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    paint(motion.current.position);
  }, [middle]);

  useLayoutEffect(() => {
    const state = motion.current;
    if (target !== state.selected) {
      state.selected = target;
      state.snap = { from: state.position, elapsed: 0, duration: 620 };
    }
    if (!dragging && (reduced || !visible)) {
      // Preserve the exact point in the glide while the section is offscreen.
      if (reduced || state.snap) paint(target);
      state.snap = null;
      return;
    }
    if (!dragging && paused && !state.snap) return;

    let frame = 0;
    let last = performance.now();
    let next = last;
    function tick(now: number) {
      if (now + .5 < next) {
        frame = requestAnimationFrame(tick);
        return;
      }
      // Keep a steady speed on high-refresh displays and avoid jumps after a
      // background tab resumes. Never run a backlog of missed frames.
      const dt = Math.min(64, Math.max(0, now - last));
      last = now;
      next = Math.max(next + frameTime, now);
      if (dragging && drag.current) {
        if (state.position !== drag.current.position) paint(drag.current.position);
      } else if (state.snap) {
        const snap = state.snap;
        snap.elapsed += dt;
        const t = Math.min(1, snap.elapsed / snap.duration);
        paint(state.selected + (snap.from - state.selected) * (1 - t) ** 3);
        if (t === 1) {
          state.snap = null;
          state.resumeAt = now + 1600;
        }
      } else if (!paused && !drag.current && now > state.resumeAt) {
        paint(state.position + dt / slideTime);
        if (state.middle !== state.selected) {
          state.selected = state.middle;
          select(state.middle);
        }
      }
      if (dragging || state.snap || !paused) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduced, dragging, visible, paused, select]);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || !motion.current.width) return;
    moved.current = false;
    const origin = motion.current.position;
    drag.current = { id: e.pointerId, start: e.clientX, origin, position: origin };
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
    d.position = d.origin + delta / (motion.current.width * .135);
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (moved.current) {
      const state = motion.current;
      state.selected = Math.round(d.position);
      state.snap = { from: d.position, elapsed: 0, duration: 380 };
      select(state.selected);
    }
    setDragging(false);
  }

  return (
    <div className="ribbon-window" data-scroll>
      <div ref={strip} className="ribbon-track" onPointerDown={down} onPointerMove={move}
        onPointerUp={release} onPointerCancel={release}
        onLostPointerCapture={e => { if (e.target === e.currentTarget) release(e); }}
        onPointerLeave={() => { if (!moved.current) drag.current = null; }}>
        {Array.from({ length: 9 }, (_, i) => {
          const slot = middle + i - 4;
          const project = items[wrap(slot, items.length)];
          const cover = project.coverUrl?.trim();
          return (
            <button type="button" key={slot} tabIndex={-1} aria-label={`Open ${project.title}`}
              className="ribbon-panel" data-slot={slot}
              onClick={e => { if (!moved.current || !e.detail) open(slot); }}>
              <span className="ribbon-art">
                <ProjectPoster project={project} hero={hero} variant={wrap(Math.floor(slot / items.length), 6)} />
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
