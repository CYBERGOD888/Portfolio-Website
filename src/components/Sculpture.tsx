import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react';

const forms = ['Trefoil', 'Twisted halo', 'Quatrefoil'];

export function Sculpture({ accent, motion }: { accent: string; motion: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [failed, setFailed] = useState(false);
  const scene = useRef<import('./sculptureScene').SceneControls | null>(null);
  const playing = motion && !reduced;
  const settings = useRef({ playing, accent });
  useEffect(() => {
    settings.current = { playing, accent };
    scene.current?.update(playing, accent);
  }, [playing, accent]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    import('./sculptureScene').then(({ mount }) => {
      if (!cancelled) {
        scene.current = mount(el, settings.current.accent, form, settings.current.playing);
        setFailed(false);
      }
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [form]);

  const changeForm = (step: number) => setForm((f) => (f + step + forms.length) % forms.length);
  return (
    <div className="sculpture">
      <div className="star-field" aria-hidden="true" />
      <div className="object-stage" ref={host} tabIndex={failed ? -1 : 0}
        role="group" aria-label={forms[form] + ' sculpture. Drag or use arrow keys to rotate.'}>
        {failed && <div className="fallback-orb" />}
      </div>
      {!failed && <div className="object-bar">
        <button aria-label="Previous sculpture" onClick={() => changeForm(-1)}><ChevronLeft size={17} /></button>
        <span className="drag-note"><Rotate3D size={16} />Drag to rotate</span>
        <span className="sr-only" aria-live="polite">{forms[form]}</span>
        <button aria-label="Next sculpture" onClick={() => changeForm(1)}><ChevronRight size={17} /></button>
      </div>}
    </div>
  );
}
