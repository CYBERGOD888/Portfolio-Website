import { useLayoutEffect, useRef } from 'react';

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function setProgress(node: HTMLElement, name: string, value: number) {
  const next = value.toFixed(4);
  if (node.style.getPropertyValue(name) !== next) node.style.setProperty(name, next);
}

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const progress = bar.current!;
    const shell = progress.closest('.app-shell')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const viewport = window.innerHeight;
      const end = Math.max(0, document.documentElement.scrollHeight - viewport);
      const y = Math.min(end, Math.max(0, window.scrollY));

      // Measure stationary containers before moving their children. The set can
      // change with admin edits, skill filters and project gallery selection.
      const targets = reduced.matches ? [] : Array.from(
        shell.querySelectorAll<HTMLElement>('[data-scroll]'),
        node => ({ node, rect: node.getBoundingClientRect() }),
      );
      progress.style.transform = `scaleX(${end ? y / end : 0})`;
      for (const { node, rect: { top, height } } of targets) {
        if (node.dataset.scroll === 'hero') {
          setProgress(node, '--hero-scroll', clamp(y / Math.max(1, height)));
          continue;
        }

        const distance = viewport - top;
        // Shorten the entrance near the page end so the footer can fully settle.
        const range = Math.max(1, Math.min(viewport * .27, 84 + height * .38, distance + end - y));
        const t = clamp(distance / range);
        setProgress(node, '--enter', t * t * (3 - 2 * t));
        setProgress(node, '--travel', 2 * clamp(distance / (viewport + height)) - 1);
        if (node.dataset.scroll === 'role') {
          setProgress(node, '--rail-fill', clamp((distance - 60) / Math.max(1, height)));
        }
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    const size = new ResizeObserver(onScroll);
    size.observe(shell);
    size.observe(document.body);
    reduced.addEventListener('change', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      size.disconnect();
      reduced.removeEventListener('change', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={bar} className="scroll-progress-bar" />
    </div>
  );
}
