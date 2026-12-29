import { useEffect, useRef, useState } from 'react';

function numericParts(value: string) {
  const match = value.match(/^(.*?)(-?\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const number = Number(match[2].replace(/,/g, ''));
  if (!Number.isFinite(number)) return null;
  return {
    prefix: match[1],
    number,
    suffix: match[3],
    decimals: match[2].split('.')[1]?.length ?? 0,
    grouping: match[2].includes(','),
  };
}

export function CountUpStat({ value, delay = 0 }: { value: string; delay?: number }) {
  const element = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(() => {
    const parts = numericParts(value);
    return parts && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? `${parts.prefix}${(0).toFixed(parts.decimals)}${parts.suffix}`
      : value;
  });

  useEffect(() => {
    const parts = numericParts(value);
    const node = element.current;
    if (!parts || !node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value);
      return;
    }

    let frame = 0;
    let start: number | null = null;
    let begun = false;
    const duration = 1900;
    const format = (n: number) => {
      const digits = n.toFixed(parts.decimals);
      const number = parts.grouping
        ? Number(digits).toLocaleString('en-US', {
            minimumFractionDigits: parts.decimals,
            maximumFractionDigits: parts.decimals,
          })
        : digits;
      return `${parts.prefix}${number}${parts.suffix}`;
    };

    const tick = (now: number) => {
      if (start === null) start = now + delay;
      const progress = Math.min(Math.max((now - start) / duration, 0), 1);
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      setShown(progress === 1 ? value : format(parts.number * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !begun) {
        begun = true;
        start = null;
        frame = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting && begun) {
        begun = false;
        cancelAnimationFrame(frame);
        setShown(format(0));
      }
    }, { threshold: 0.2 });

    setShown(format(0));
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, delay]);

  return <span ref={element} className="stat-count" aria-label={value}>
    <span aria-hidden="true">{shown}</span>
  </span>;
}
