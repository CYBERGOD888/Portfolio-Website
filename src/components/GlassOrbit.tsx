import { memo, useId, type CSSProperties } from 'react';

// Red and green encode horizontal and vertical sampling offsets. The middle
// magnifies gently and the thicker rim bends the underlying image more sharply.
let lensMap: string | undefined;
function refractionMap() {
  if (lensMap || typeof document === 'undefined') return lensMap;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pixels = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + .5) * 2 / size - 1;
    const y = (Math.floor(i / size) + .5) * 2 / size - 1;
    const radius = Math.min(1, Math.hypot(x, y));
    const strength = 54 + 72 * radius ** 5;
    pixels.data[i * 4] = 128 - x * strength;
    pixels.data[i * 4 + 1] = 128 - y * strength;
    pixels.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  lensMap = canvas.toDataURL();
  return lensMap;
}

export const GlassOrbit = memo(function GlassOrbit() {
  const id = useId();
  const map = refractionMap();
  const style = map ? { '--refraction': `url("#${id}")` } as CSSProperties : undefined;

  return (
    <div className="glass-orbit" aria-hidden="true" style={style}>
      <svg className="orbit-rim" viewBox="0 0 600 630" fill="none">
        <defs>
          {map && <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={map} width="100%" height="100%" preserveAspectRatio="none" result="offsets" />
            <feDisplacementMap in="SourceGraphic" in2="offsets" scale="28" xChannelSelector="R" yChannelSelector="G" />
          </filter>}
          <linearGradient id={`rim-${id}`} x1="0" x2="1" y1="0" y2=".3">
            <stop stopColor="#fff" stopOpacity=".06" />
            <stop offset=".13" stopColor="#fff" stopOpacity=".92" />
            <stop offset=".28" stopColor="#d9eafa" stopOpacity=".15" />
            <stop offset=".51" stopColor="#fff" stopOpacity=".72" />
            <stop offset=".67" stopColor="#ffddb9" stopOpacity=".18" />
            <stop offset=".91" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity=".14" />
          </linearGradient>
        </defs>
        <path fill={`url(#rim-${id})`} opacity=".5"
          d="M85 343C-64 466 70 468 273 396 471 326 642 193 517 188 644 179 475 327 277 406 59 490-65 458 85 343Z" />
        <path stroke={`url(#rim-${id})`} strokeWidth="1.7"
          d="M85 343C-65 458 59 490 277 406 475 327 644 179 517 188M85 343C-64 466 70 468 273 396 471 326 642 193 517 188" />
      </svg>
      <span className="orbit-lens">
        <svg viewBox="0 0 40 40" fill="currentColor">
          <path d="M20 0C21.5 15 24 18.5 40 20 24 21.5 21.5 25 20 40 18.5 25 16 21.5 0 20 16 18.5 18.5 15 20 0Z" />
        </svg>
      </span>
      <span className="orbit-lens small" />
    </div>
  );
});
