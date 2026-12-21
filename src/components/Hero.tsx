import { useState, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { ArrowRight, Mail, MapPin, Github, Linkedin, Twitter, Globe, Sparkles, Copy, Check } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';
import { Sculpture } from './Sculpture';

interface HeroProps {
  data: PortfolioData;
  previewMode: boolean;
  onEditHero: () => void;
}

export function Hero({ data, previewMode, onEditHero }: HeroProps) {
  const { hero, socials } = data;
  const kinetic = hero.layout === 'kinetic';
  const [imgFailed, setImgFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [portraitActive, setPortraitActive] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const parallaxRafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (parallaxRafRef.current) cancelAnimationFrame(parallaxRafRef.current);
    };
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || hero.background3dMotion === false || kinetic) {
      el.style.setProperty('--hero-scroll-y', '0px');
      el.style.setProperty('--hero-scroll-z', '-80px');
      el.style.setProperty('--hero-scroll-rx', '0deg');
      el.style.setProperty('--hero-scroll-scale', '1.1');
      return;
    }

    let scrollRaf = 0;

    const updateScroll3d = () => {
      const height = Math.max(1, el.offsetHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / height));
      el.style.setProperty('--hero-scroll-y', `${(progress * 95).toFixed(2)}px`);
      el.style.setProperty('--hero-scroll-z', `${(-80 - progress * 140).toFixed(2)}px`);
      el.style.setProperty('--hero-scroll-rx', `${(progress * 8).toFixed(2)}deg`);
      el.style.setProperty('--hero-scroll-scale', `${(1.1 + progress * 0.14).toFixed(3)}`);
      scrollRaf = 0;
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateScroll3d);
      }
    };

    updateScroll3d();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [hero.background3dMotion, kinetic]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (parallaxRafRef.current) return;

    parallaxRafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const pxPct = ((clientX - rect.left) / rect.width) * 100;
      const pyPct = ((clientY - rect.top) / rect.height) * 100;
      const nx = pxPct / 100 - 0.5;
      const ny = pyPct / 100 - 0.5;
      el.style.setProperty('--hero-px', `${(nx * 20).toFixed(2)}px`);
      el.style.setProperty('--hero-py', `${(ny * 14).toFixed(2)}px`);
      el.style.setProperty('--hero-rx', `${(-ny * 8).toFixed(2)}deg`);
      el.style.setProperty('--hero-ry', `${(nx * 10).toFixed(2)}deg`);
      el.style.setProperty('--hero-mx-pct', `${pxPct.toFixed(1)}%`);
      el.style.setProperty('--hero-my-pct', `${pyPct.toFixed(1)}%`);
      parallaxRafRef.current = 0;
    });
  };

  const handleMagneticMove = (e: MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const my = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    target.style.setProperty('--mag-x', `${mx.toFixed(1)}px`);
    target.style.setProperty('--mag-y', `${my.toFixed(1)}px`);
  };

  const handleMagneticLeave = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--mag-x', '0px');
    e.currentTarget.style.setProperty('--mag-y', '0px');
  };

  const handleCopyHeroEmail = async () => {
    if (!data.email) return;
    try {
      await navigator.clipboard.writeText(data.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleMouseLeave = () => {
    const el = heroRef.current;
    if (!el) return;
    if (parallaxRafRef.current) {
      cancelAnimationFrame(parallaxRafRef.current);
      parallaxRafRef.current = 0;
    }
    el.style.setProperty('--hero-px', '0px');
    el.style.setProperty('--hero-py', '0px');
    el.style.setProperty('--hero-rx', '0deg');
    el.style.setProperty('--hero-ry', '0deg');
  };

  useEffect(() => {
    setImgFailed(false);
  }, [hero.avatarUrl]);

  useEffect(() => {
    setBgFailed(false);
  }, [hero.backgroundImageUrl]);

  const initials = hero.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const displayFirstName = hero.name.trim().split(/\s+/)[0] || hero.name || 'Alex';

  const showPfp = Boolean(hero.avatarUrl.trim()) && !imgFailed;
  const hasBg = Boolean(hero.backgroundImageUrl.trim()) && !bgFailed;
  const useGlass = hero.glassmorphism;
  const useBg3d = hero.background3dMotion !== false;

  const blendStrength = hero.pfpBlendStrength ?? 65;
  const blendInner = Math.max(20, Math.round(72 - blendStrength * 0.45));
  const blendMid = Math.min(88, blendInner + 22);

  const heroStyle = {
    '--hero-bg-blur': `${hero.backgroundBlur ?? 0}px`,
    '--hero-glass-blur': `${hero.glassBlur ?? 24}px`,
    '--hero-glass-alpha': String(hero.glassTintOpacity ?? 0.48),
    '--pfp-blend-inner': `${blendInner}%`,
    '--pfp-blend-mid': `${blendMid}%`,
  } as CSSProperties;

  const socialItems = [
    { key: 'github', url: socials.github, icon: Github, label: 'GitHub' },
    { key: 'linkedin', url: socials.linkedin, icon: Linkedin, label: 'LinkedIn' },
    { key: 'twitter', url: socials.twitter, icon: Twitter, label: 'Twitter' },
    { key: 'website', url: socials.website, icon: Globe, label: 'Website' },
  ].filter((item) => item.url.trim().length > 0);

  const renderAvatar = (className: string) =>
    showPfp ? (
      <img
        src={hero.avatarUrl}
        alt={`${hero.name} profile picture`}
        className={className}
        onError={() => setImgFailed(true)}
      />
    ) : (
      <div className="profile-avatar-fallback">{initials || 'AR'}</div>
    );

  return (
    <section
      ref={heroRef}
      id="top"
      className={`hero hero-${hero.layout} ${hasBg ? 'hero-has-bg' : ''} ${
        useGlass ? 'hero-glass-enabled' : ''
      } ${useBg3d ? 'hero-bg-3d-enabled' : ''}`}
      style={heroStyle}
      onMouseMove={useBg3d && !kinetic ? handleMouseMove : undefined}
      onMouseLeave={handleMouseLeave}
    >
      {hasBg && (
        <div className="hero-bg-3d-wrap" aria-hidden="true">
          <img
            className="hero-bg-image"
            src={hero.backgroundImageUrl}
            alt=""
            onError={() => setBgFailed(true)}
          />
        </div>
      )}
      {hasBg && <div className="hero-bg-scrim" aria-hidden="true" />}
      <div className="hero-grid-pattern" aria-hidden="true" />
      <div className="hero-interactive-light" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="container">
        <div className={`hero-container ${useGlass ? 'hero-glass-surface' : ''}`}>
          {hero.layout === 'editorial' && (
            <div
              className={`hero-editorial-visual hero-anim hero-anim-2 ${
                portraitActive ? 'is-interactive-active' : ''
              }`}
              onClick={() => setPortraitActive((prev) => !prev)}
              role="button"
              tabIndex={0}
              aria-label="Toggle quick stack highlights"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPortraitActive((prev) => !prev);
                }
              }}
            >
              <div
                className={`hero-editorial-portrait-frame ${
                  hero.pfpEdgeBlend !== false ? 'has-edge-blend' : ''
                }`}
              >
                {renderAvatar('hero-editorial-portrait')}
              </div>

              {portraitActive && data.skills.length > 0 && (
                <div className="hero-portrait-hud" onClick={(e) => e.stopPropagation()}>
                  {data.skills.slice(0, 4).map((skill) => (
                    <span key={skill.id} className="mini-chip">
                      {skill.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="hero-content">
            {!kinetic && hero.layout !== 'split' && hero.layout !== 'editorial' && (
              <div className="hero-inline-pfp-wrap hero-anim hero-anim-1">
                <div className="hero-inline-pfp">{renderAvatar('profile-avatar-img')}</div>
              </div>
            )}

            {hero.badge && (
              <div className="hero-badge-row hero-anim hero-anim-1">
                <span className="hero-badge">
                  {hero.showAvailabilityDot && <span className="availability-dot" />}
                  <span>{hero.badge}</span>
                </span>
                {import.meta.env.DEV && !previewMode && (
                  <button
                    type="button"
                    className="inline-edit-pill"
                    onClick={onEditHero}
                    title="Edit Hero Section"
                  >
                    <Sparkles size={13} />
                    <span>Edit Hero</span>
                  </button>
                )}
              </div>
            )}

            {kinetic ? (
              <h1 className="kinetic-title hero-anim hero-anim-2">
                {hero.greeting} <span>{displayFirstName}.</span>
              </h1>
            ) : hero.layout === 'editorial' ? (
              <h1 className="hero-editorial-title hero-anim hero-anim-3">
                <span>{hero.greeting} </span>
                <em className="hero-editorial-name">{displayFirstName}.</em>
              </h1>
            ) : (
              <>
                <p className="hero-greeting hero-anim hero-anim-2">{hero.greeting}</p>
                <h1 className="hero-title hero-anim hero-anim-3">{hero.name}</h1>
              </>
            )}

            <h2 className="hero-role hero-anim hero-anim-4">{hero.role}</h2>
            <p className="hero-tagline hero-anim hero-anim-5">{hero.tagline}</p>

            <div className="hero-actions hero-anim hero-anim-6">
              {hero.primaryCtaLabel && (
                <a
                  href={hero.primaryCtaHref || '#projects'}
                  className={`btn btn-primary hero-cta-primary hero-magnetic ${
                    hero.layout === 'editorial' ? 'btn-pill' : ''
                  }`}
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowRight size={17} className="hero-cta-arrow" />
                </a>
              )}
              {hero.secondaryCtaLabel && (
                <a
                  href={hero.secondaryCtaHref || '#contact'}
                  className={`btn btn-secondary hero-cta-secondary hero-magnetic ${
                    hero.layout === 'editorial' ? 'btn-pill' : ''
                  }`}
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                >
                  {(kinetic || hero.layout === 'editorial') && <Mail size={17} />}
                  <span>{hero.secondaryCtaLabel}</span>
                </a>
              )}
            </div>

            <div className="hero-meta hero-anim hero-anim-7">
              {hero.location && (
                <span className="hero-location">
                  <MapPin size={15} />
                  <span>{hero.location}</span>
                </span>
              )}
              {data.email && (
                <button
                  type="button"
                  className="hero-copy-email"
                  onClick={handleCopyHeroEmail}
                  title="Copy email address"
                >
                  {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                  <span className={kinetic ? 'sr-only' : ''}>{copiedEmail ? 'Email copied!' : data.email}</span>
                </button>
              )}
              <div className="hero-socials">
                {socialItems.map(({ key, url, icon: Icon, label }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="social-pill"
                    aria-label={label}
                    title={label}
                  >
                    <Icon size={16} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {kinetic && <Sculpture accent={data.accentColor} motion={useBg3d} />}
          {hero.layout === 'split' && (
            <div className="hero-visual hero-anim hero-anim-4">
              <div className={`profile-card ${useGlass ? 'profile-card-glass' : ''}`}>
                <div className="profile-avatar-wrap">
                  {renderAvatar('profile-avatar-img')}
                </div>
                <div className="profile-card-info">
                  <div className="profile-card-name">{hero.name}</div>
                  <div className="profile-card-role">{hero.role}</div>
                </div>
                <div className="profile-card-chips">
                  {data.skills.slice(0, 4).map((skill) => (
                    <span key={skill.id} className="mini-chip">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
