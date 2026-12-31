import { useLayoutEffect, useRef } from 'react';

// A repeatable, multi-scale tear. Each pass adds smaller fibres to the edge.
function paperEdge() {
  let seed = 73;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const edge = new Float32Array(1025);
  for (let step = 256; step >= 1; step /= 2) {
    for (let i = step; i < edge.length; i += 2 * step) {
      edge[i] = (edge[i - step] + edge[i + step]) / 2 + (random() - .5) * 3.6 * step ** .57;
    }
  }
  return edge;
}

const fibres = paperEdge();
const width = 900;
const height = 1000;

// Draw the cutout once. Keeping the alpha channel intact lets both transparent
// photos and ordinary rectangular portraits use the same burn effect.
function cutout(img: HTMLImageElement) {
  const paper = document.createElement('canvas');
  paper.width = width;
  paper.height = height;
  const ctx = paper.getContext('2d')!;
  const scale = Math.max((width - 48) / img.naturalWidth, (height - 36) / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const x = (width - w) / 2;
  ctx.drawImage(img, x - 10, 8, w + 20, h + 13);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#f1e5cf';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(img, x, 20, w, h);
  return paper;
}

function render(ctx: CanvasRenderingContext2D, paper: HTMLCanvasElement, amount: number) {
  ctx.clearRect(0, 0, width, height);
  if (amount <= 0) return;
  const heat = Math.min(1, (1 - amount) * 14);
  const front = new Path2D();
  const sparks = new Path2D();
  front.moveTo(0, 0);
  for (let x = 0; x <= width; x++) {
    const t = x / width;
    const fold = 920 - 70 * t - 660 * (t - .39) ** 2;
    const y = fold - 1050 * (1 - amount) + fibres[x]
      + heat * (38 * Math.sin(t * 18 + amount * 12) + 13 * Math.sin(t * 52 - amount * 18));
    front.lineTo(x, y);
    if (heat && x % 17 === 0) {
      const age = (amount * 4 + x * .317) % 1;
      sparks.rect(x + 20 * Math.sin(x + age), y - 140 * age, 3 * (1 - age), 5 * (1 - age));
    }
  }
  front.lineTo(width, 0);
  front.closePath();
  ctx.save();
  ctx.clip(front);
  ctx.drawImage(paper, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.lineJoin = 'round';
  // The scorched band cools into a light, irregular paper edge as it settles.
  ctx.lineWidth = 52;
  ctx.strokeStyle = `rgba(43, 17, 5, ${heat * .75})`;
  ctx.stroke(front);
  ctx.lineWidth = 30;
  ctx.strokeStyle = '#f2e6cf';
  ctx.stroke(front);
  ctx.globalAlpha = heat;
  ctx.strokeStyle = '#261711';
  ctx.stroke(front);
  ctx.shadowColor = '#ff5600';
  ctx.shadowBlur = 28 * heat;
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#ff620e';
  ctx.stroke(front);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fff6ae';
  ctx.stroke(front);
  ctx.restore();
  if (heat) {
    ctx.save();
    ctx.globalAlpha = heat;
    ctx.fillStyle = '#ffab50';
    ctx.fill(sparks);
    ctx.restore();
  }
}

interface PortraitProps {
  src: string;
  name: string;
  burn: boolean;
  onError: () => void;
}

export function PaperPortrait({ src, name, burn, onError }: PortraitProps) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const img = image.current!;
    const surface = canvas.current!;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && burn && !media.matches) {
        window.addEventListener('scroll', update, { passive: true });
        update();
      } else {
        window.removeEventListener('scroll', update);
      }
    });
    let paper: HTMLCanvasElement | undefined;
    let frame = 0;
    let start = 0;
    let last = -1;
    let intro = burn && !media.matches && window.scrollY < 10;

    function paint(now: number) {
      frame = 0;
      if (!paper || !ctx) return;
      const motion = burn && !media.matches;
      if (!motion) intro = false;
      const elapsed = Math.max(0, (now - start) / 1700);
      if (elapsed >= 1) intro = false;
      const reveal = intro ? 1 - (1 - elapsed) ** 2 : 1;
      const bounds = surface.getBoundingClientRect();
      // Burn from the bottom back up as the portrait leaves the viewport.
      const scroll = motion ? Math.max(0, (48 - bounds.top) / Math.max(1, bounds.height)) : 0;
      const amount = Math.max(0, reveal - scroll);
      if (amount !== last) render(ctx, paper, amount);
      last = amount;
      if (intro) frame = requestAnimationFrame(paint);
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function prepare() {
      if (!img.naturalWidth) return;
      paper = cutout(img);
      surface.hidden = false;
      img.style.opacity = '0';
      start = performance.now();
      update();
    }
    if (img.complete) prepare();
    else img.addEventListener('load', prepare);
    function syncMotion() {
      visibility.disconnect();
      visibility.observe(surface);
      update();
    }
    media.addEventListener('change', syncMotion);
    visibility.observe(surface);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      img.removeEventListener('load', prepare);
      visibility.disconnect();
      media.removeEventListener('change', syncMotion);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      surface.hidden = true;
      img.style.opacity = '';
    };
  }, [src, burn]);

  return <>
    <img ref={image} className="hero-editorial-portrait" alt={name} src={src} onError={onError} />
    <canvas ref={canvas} width={width} height={height} aria-hidden="true" hidden />
  </>;
}
