import { useEffect, useRef } from 'react';

// Update just the surface under the pointer, with no render loop while idle.
export function useGlassHighlights(enabled: boolean) {
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = shell.current;
    if (!root || !enabled) return;
    const fine = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
    let active: HTMLElement | null = null;
    let frame = 0;
    let x = 0;
    let y = 0;

    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      active?.style.removeProperty('--shine-x');
      active?.style.removeProperty('--shine-y');
      active = null;
    }
    function paint() {
      frame = 0;
      if (!active) return;
      const rect = active.getBoundingClientRect();
      active.style.setProperty('--shine-x', Math.round(x - rect.left) + 'px');
      active.style.setProperty('--shine-y', Math.round(y - rect.top) + 'px');
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') return;
      const surface = event.target instanceof Element
        ? event.target.closest<HTMLElement>('.glass-pane, .glass-control, .btn-primary')
        : null;
      if (active !== surface) clear();
      active = surface;
      if (!active) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', clear);
    fine.addEventListener('change', clear);
    return () => {
      clear();
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', clear);
      fine.removeEventListener('change', clear);
    };
  }, [enabled]);
  return shell;
}
