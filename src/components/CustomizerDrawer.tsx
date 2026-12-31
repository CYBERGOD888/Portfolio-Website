import { useState, useRef, type ChangeEvent } from 'react';
import {
  X,
  Plus,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Layout,
  User,
  FolderKanban,
  Briefcase,
  Share2,
  Crop,
  Orbit,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { PfpCropModal } from './PfpCropModal';
import type {
  PortfolioData,
  HeroLayout,
  CursorStyle,
  ProjectItem,
  ExperienceItem,
  SectionVisibility,
} from '../types/portfolio';
import { ACCENT_PRESETS, HERO_BG_PRESETS, PROJECT_GRADIENTS } from '../data/defaultPortfolio';

export type CustomizerTab = 'hero' | 'about' | 'skills' | 'projects' | 'experience' | 'contact';

interface CustomizerDrawerProps {
  open: boolean;
  activeTab: CustomizerTab;
  data: PortfolioData;
  onChangeTab: (tab: CustomizerTab) => void;
  onClose: () => void;
  onUpdate: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onExport: () => void;
  onImport: (jsonText: string) => boolean;
  onReset: () => void;
}

export function CustomizerDrawer({
  open,
  activeTab,
  data,
  onChangeTab,
  onClose,
  onUpdate,
  onExport,
  onImport,
  onReset,
}: CustomizerDrawerProps) {
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('Frontend');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pfpInputRef = useRef<HTMLInputElement>(null);
  const heroBgInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const readImageAsDataUrl = (
    e: ChangeEvent<HTMLInputElement>,
    maxDim: number,
    onLoaded: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) return;

      // Preserve transparency for PNG/WebP/SVG; only JPEG-compress opaque large photos
      const isTransparentType =
        file.type === 'image/png' ||
        file.type === 'image/webp' ||
        file.type === 'image/svg+xml';

      if (file.size <= 250 * 1024 || file.type === 'image/svg+xml') {
        onLoaded(rawUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onLoaded(rawUrl);
          return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        onLoaded(
          isTransparentType
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.85)
        );
      };
      img.onerror = () => onLoaded(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateHero = <K extends keyof PortfolioData['hero']>(
    key: K,
    value: PortfolioData['hero'][K]
  ) => {
    onUpdate((prev) => ({
      ...prev,
      hero: { ...prev.hero, [key]: value },
    }));
  };

  const toggleSection = (key: keyof SectionVisibility) => {
    onUpdate((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: !prev.sections[key] },
    }));
  };

  const addSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    onUpdate((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          id: `sk-${Date.now()}`,
          name: trimmed,
          category: newSkillCategory.trim() || 'General',
        },
      ],
    }));
    setNewSkillName('');
  };

  const addProject = () => {
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      title: 'New Project',
      description: 'Describe what you built, the problem it solves, and the stack used.',
      tags: ['React', 'TypeScript'],
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      featured: true,
      gradient: PROJECT_GRADIENTS[data.projects.length % PROJECT_GRADIENTS.length],
    };
    onUpdate((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    onUpdate((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProject = (id: string) => {
    onUpdate((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const addExperience = () => {
    const item: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: 'Software Engineer',
      company: 'Company Name',
      period: '2025 — Present',
      description: 'Key responsibilities, impact, and technologies used.',
    };
    onUpdate((prev) => ({
      ...prev,
      experience: [item, ...prev.experience],
    }));
  };

  const updateExperience = (id: string, patch: Partial<ExperienceItem>) => {
    onUpdate((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  };

  const handleFileImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImport(String(reader.result ?? ''));
      setImportStatus(ok ? 'Configuration imported!' : 'Invalid JSON file.');
      setTimeout(() => setImportStatus(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabs: { id: CustomizerTab; label: string; icon: typeof Layout }[] = [
    { id: 'hero', label: 'Hero & Theme', icon: Layout },
    { id: 'about', label: 'About', icon: User },
    { id: 'skills', label: 'Skills', icon: Orbit },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'contact', label: 'Contact & Data', icon: Share2 },
  ];

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-label="Customize Portfolio"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Customize Portfolio</h2>
            <p className="drawer-subtitle">Draft changes stay in this browser until you save the public version.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close customizer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-tabs" role="tablist">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`drawer-tab ${activeTab === id ? 'active' : ''}`}
              onClick={() => onChangeTab(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="drawer-body" key={activeTab}>
          {activeTab === 'hero' && (
            <div className="editor-stack">
              <div className="editor-group">
                <h3 className="editor-heading">Hero Layout</h3>
                <div className="segmented-control">
                  {(['kinetic', 'editorial', 'split', 'centered', 'minimal'] as HeroLayout[]).map((layout) => (
                    <button
                      key={layout}
                      type="button"
                      className={`seg-btn ${data.hero.layout === layout ? 'active' : ''}`}
                      onClick={() => updateHero('layout', layout)}
                    >
                      {layout.charAt(0).toUpperCase() + layout.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="editor-group">
                <h3 className="editor-heading">Theme &amp; Accent Color</h3>
                <div className="segmented-control">
                  {(['dark', 'light'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`seg-btn ${data.theme === mode ? 'active' : ''}`}
                      onClick={() => onUpdate((p) => ({ ...p, theme: mode }))}
                    >
                      {mode === 'dark' ? 'Dark Mode' : 'Light Mode'}
                    </button>
                  ))}
                </div>

                <div className="color-presets">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      className={`color-swatch ${
                        data.accentColor.toLowerCase() === preset.value ? 'active' : ''
                      }`}
                      style={{ backgroundColor: preset.value }}
                      title={preset.name}
                      aria-label={`Accent ${preset.name}`}
                      onClick={() =>
                        onUpdate((p) => ({ ...p, accentColor: preset.value }))
                      }
                    />
                  ))}
                  <label className="color-picker-label" title="Custom color">
                    <input
                      type="color"
                      value={data.accentColor}
                      onChange={(e) =>
                        onUpdate((p) => ({ ...p, accentColor: e.target.value }))
                      }
                    />
                    <span>Custom</span>
                  </label>
                </div>
              </div>

              <div className="editor-group">
                <h3 className="editor-heading">Hero Content</h3>
                <label className="field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    value={data.hero.name}
                    onChange={(e) => updateHero('name', e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Greeting</span>
                  <input
                    type="text"
                    value={data.hero.greeting}
                    onChange={(e) => updateHero('greeting', e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Role / Headline</span>
                  <input
                    type="text"
                    value={data.hero.role}
                    onChange={(e) => updateHero('role', e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Tagline</span>
                  <textarea
                    rows={3}
                    value={data.hero.tagline}
                    onChange={(e) => updateHero('tagline', e.target.value)}
                  />
                </label>
                <div className="field-row">
                  <label className="field">
                    <span>Badge Text</span>
                    <input
                      type="text"
                      value={data.hero.badge}
                      onChange={(e) => updateHero('badge', e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Location</span>
                    <input
                      type="text"
                      value={data.hero.location}
                      onChange={(e) => updateHero('location', e.target.value)}
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Developer PFP (Image URL or Upload)</span>
                  <input
                    type="text"
                    placeholder="https://... or /default-pfp.svg"
                    value={data.hero.avatarUrl}
                    onChange={(e) => updateHero('avatarUrl', e.target.value)}
                  />
                </label>
                <div className="upload-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() => pfpInputRef.current?.click()}
                  >
                    <Upload size={13} />
                    <span>Upload PFP</span>
                  </button>
                  {data.hero.avatarUrl && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => setCropSource(data.hero.avatarUrl)}
                    >
                      <Crop size={13} />
                      <span>Crop PFP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() => updateHero('avatarUrl', './default-pfp.svg')}
                  >
                    Use Default PFP
                  </button>
                  {data.hero.avatarUrl && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => updateHero('avatarUrl', '')}
                    >
                      Use Initials
                    </button>
                  )}
                </div>
                <input
                  ref={pfpInputRef}
                  type="file"
                  accept="image/png,image/webp,image/svg+xml,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) =>
                    readImageAsDataUrl(e, 1400, (url) => setCropSource(url))
                  }
                />

                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={data.hero.pfpEdgeBlend !== false}
                    onChange={(e) => updateHero('pfpEdgeBlend', e.target.checked)}
                  />
                  <span>Auto-Blend PFP Edges into Background</span>
                </label>

                {data.hero.pfpEdgeBlend !== false && (
                  <label className="field range-field">
                    <span>Edge Blend Strength ({data.hero.pfpBlendStrength ?? 65}%)</span>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={data.hero.pfpBlendStrength ?? 65}
                      onChange={(e) =>
                        updateHero('pfpBlendStrength', Number(e.target.value))
                      }
                    />
                  </label>
                )}

                <div className="editor-group">
                  <h3 className="editor-heading">Background &amp; motion</h3>
                  <label className="field">
                    <span>Background Image URL</span>
                    <input
                      type="text"
                      placeholder="https://... or upload an image below"
                      value={data.hero.backgroundImageUrl}
                      onChange={(e) =>
                        updateHero('backgroundImageUrl', e.target.value)
                      }
                    />
                  </label>
                  <div className="upload-row">
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => heroBgInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>Upload Background</span>
                    </button>
                    {data.hero.backgroundImageUrl && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => updateHero('backgroundImageUrl', '')}
                      >
                        Clear Background
                      </button>
                    )}
                  </div>
                  <input
                    ref={heroBgInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      readImageAsDataUrl(e, 1600, (url) =>
                        updateHero('backgroundImageUrl', url)
                      )
                    }
                  />

                  <div className="preset-pills">
                    {HERO_BG_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        className={`preset-pill ${
                          data.hero.backgroundImageUrl === preset.value ? 'active' : ''
                        }`}
                        onClick={() =>
                          updateHero('backgroundImageUrl', preset.value)
                        }
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>

                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={data.hero.background3dMotion !== false}
                      onChange={(e) =>
                        updateHero('background3dMotion', e.target.checked)
                      }
                    />
                    <span>Enable 3D motion</span>
                  </label>

                  {data.hero.layout === 'editorial' && (
                    <label className="checkbox-field">
                      <input type="checkbox" checked={data.hero.paperBurn !== false}
                        onChange={e => updateHero('paperBurn', e.target.checked)} />
                      <span>Paper burn on portrait</span>
                    </label>
                  )}

                  <label className="checkbox-field">
                    <input type="checkbox" checked={data.liquidGlass !== false}
                      onChange={e => {
                        const liquidGlass = e.target.checked;
                        onUpdate(prev => ({ ...prev, liquidGlass }));
                      }} />
                    <span>Liquid glass across the site</span>
                  </label>

                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={data.hero.glassmorphism}
                      onChange={(e) =>
                        updateHero('glassmorphism', e.target.checked)
                      }
                    />
                    <span>Frosted panel behind the entire hero</span>
                  </label>

                  <label className="field range-field">
                    <span>Background Image Blur ({data.hero.backgroundBlur ?? 0}px)</span>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      value={data.hero.backgroundBlur ?? 0}
                      onChange={(e) =>
                        updateHero('backgroundBlur', Number(e.target.value))
                      }
                    />
                  </label>

                  {(data.liquidGlass !== false || data.hero.glassmorphism) && (
                    <div className="field-row">
                      <label className="field range-field">
                        <span>Glass blur ({data.hero.glassBlur ?? 24}px)</span>
                        <input
                          type="range"
                          min={0}
                          max={50}
                          value={data.hero.glassBlur ?? 24}
                          onChange={(e) =>
                            updateHero('glassBlur', Number(e.target.value))
                          }
                        />
                      </label>
                      <label className="field range-field">
                        <span>
                          Glass tint ({Math.round((data.hero.glassTintOpacity ?? 0.48) * 100)}%)
                        </span>
                        <input
                          type="range"
                          min={15}
                          max={85}
                          value={Math.round((data.hero.glassTintOpacity ?? 0.48) * 100)}
                          onChange={(e) =>
                            updateHero(
                              'glassTintOpacity',
                              Number(e.target.value) / 100
                            )
                          }
                        />
                      </label>
                    </div>
                  )}

                  <div className="editor-group">
                    <h3 className="editor-heading">Responsive Cursor Effect</h3>
                    <div className="segmented-control">
                      {(
                        [
                          ['ring', 'Ring + Glow'],
                          ['spotlight', 'Spotlight'],
                          ['dot', 'Minimal Dot'],
                          ['off', 'Off'],
                        ] as [CursorStyle, string][]
                      ).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          className={`seg-btn ${
                            (data.cursorStyle ?? 'ring') === mode ? 'active' : ''
                          }`}
                          onClick={() =>
                            onUpdate((p) => ({ ...p, cursorStyle: mode }))
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="field-row">
                  <label className="field">
                    <span>Primary Button</span>
                    <input
                      type="text"
                      value={data.hero.primaryCtaLabel}
                      onChange={(e) => updateHero('primaryCtaLabel', e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Primary Link</span>
                    <input
                      type="text"
                      value={data.hero.primaryCtaHref}
                      onChange={(e) => updateHero('primaryCtaHref', e.target.value)}
                    />
                  </label>
                </div>
                <div className="field-row">
                  <label className="field">
                    <span>Secondary Button</span>
                    <input
                      type="text"
                      value={data.hero.secondaryCtaLabel}
                      onChange={(e) => updateHero('secondaryCtaLabel', e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Secondary Link</span>
                    <input
                      type="text"
                      value={data.hero.secondaryCtaHref}
                      onChange={(e) => updateHero('secondaryCtaHref', e.target.value)}
                    />
                  </label>
                </div>
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={data.hero.showAvailabilityDot}
                    onChange={(e) => updateHero('showAvailabilityDot', e.target.checked)}
                  />
                  <span>Show live availability indicator dot</span>
                </label>
              </div>

              <div className="editor-group">
                <h3 className="editor-heading">Visible Sections</h3>
                <div className="toggle-grid">
                  {(
                    [
                      ['stats', 'Stats'],
                      ['about', 'About'],
                      ['skills', 'Skills'],
                      ['projects', 'Projects'],
                      ['experience', 'Experience'],
                      ['contact', 'Contact'],
                    ] as [keyof SectionVisibility, string][]
                  ).map(([key, label]) => (
                    <label key={key} className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={data.sections[key]}
                        onChange={() => toggleSection(key)}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="editor-stack">
              <div className="editor-group">
                <h3 className="editor-heading">About Section</h3>
                <label className="field">
                  <span>Section Title</span>
                  <input
                    type="text"
                    value={data.aboutTitle}
                    onChange={(e) =>
                      onUpdate((p) => ({ ...p, aboutTitle: e.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  <span>Bio</span>
                  <textarea
                    rows={4}
                    value={data.aboutBio}
                    onChange={(e) =>
                      onUpdate((p) => ({ ...p, aboutBio: e.target.value }))
                    }
                  />
                </label>
              </div>

              <div className="editor-group">
                <div className="editor-heading-row">
                  <h3 className="editor-heading">Stats</h3>
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() =>
                      onUpdate((p) => ({
                        ...p,
                        stats: [
                          ...p.stats,
                          { id: `stat-${Date.now()}`, label: 'New Stat', value: '10+' },
                        ],
                      }))
                    }
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
                </div>
                <label className="checkbox-field">
                  <input type="checkbox" checked={data.autoGithubStars}
                    onChange={e => onUpdate(p => ({ ...p, autoGithubStars: e.target.checked }))} />
                  <span>Automatically sync Open Source Stars from GitHub</span>
                </label>
                {data.autoGithubStars && <label className="field">
                  <span>GitHub username</span>
                  <input type="text" value={data.githubStarsUsername}
                    onChange={e => onUpdate(p => ({ ...p, githubStarsUsername: e.target.value.trim() }))} />
                  <small>The Open Source Stars card uses the total stars on this account’s public repositories. Its saved value is shown if GitHub is unavailable.</small>
                </label>}
                {data.stats.map((stat) => (
                  <div key={stat.id} className="inline-item-row">
                    <input
                      type="text"
                      value={stat.value}
                      aria-label="Stat value"
                      onChange={(e) =>
                        onUpdate((p) => ({
                          ...p,
                          stats: p.stats.map((s) =>
                            s.id === stat.id ? { ...s, value: e.target.value } : s
                          ),
                        }))
                      }
                    />
                    <input
                      type="text"
                      value={stat.label}
                      aria-label="Stat label"
                      onChange={(e) =>
                        onUpdate((p) => ({
                          ...p,
                          stats: p.stats.map((s) =>
                            s.id === stat.id ? { ...s, label: e.target.value } : s
                          ),
                        }))
                      }
                    />
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label="Remove stat"
                      onClick={() =>
                        onUpdate((p) => ({
                          ...p,
                          stats: p.stats.filter((s) => s.id !== stat.id),
                        }))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          )}

          {activeTab === 'skills' && (
            <div className="editor-stack">
              <label className="field">Section title
                <input value={data.skillsTitle ?? 'Skills & Tools'} onChange={e => onUpdate(p => ({ ...p, skillsTitle: e.target.value }))} />
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={data.skillsMotion !== false}
                  onChange={e => onUpdate(p => ({ ...p, skillsMotion: e.target.checked }))} />
                Animate skill orbits and cards
              </label>
              <div className="editor-group">
                <h3 className="editor-heading">Add skill</h3>
                <div className="inline-item-row">
                  <input
                    type="text"
                    placeholder="Skill (e.g. Docker)"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={newSkillCategory}
                    onChange={(e) => setNewSkillCategory(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-xs"
                    aria-label="Add skill"
                    onClick={addSkill}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="editor-stack">
                  {data.skills.map((skill, i) => (
                    <div key={skill.id} className="editor-card">
                      <div className="editor-card-head">
                        <strong>{skill.name || 'Skill'}</strong>
                        <OrderButtons index={i} count={data.skills.length} label={skill.name}
                          move={to => onUpdate(p => ({ ...p, skills: reorder(p.skills, i, to) }))} />
                      <button
                        type="button"
                        className="icon-btn danger"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() =>
                          onUpdate((p) => ({
                            ...p,
                            skills: p.skills.filter((s) => s.id !== skill.id),
                          }))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                      </div>
                      {(['name', 'category', 'note'] as const).map(key => (
                        <label className="field" key={key}>
                          {key === 'name' ? 'Skill name' : key === 'category' ? 'Category' : 'How I use it (optional)'}
                          <input value={skill[key] ?? ''} onChange={e => {
                            const value = e.target.value;
                            onUpdate(p => ({ ...p, skills: p.skills.map(s => s.id === skill.id ? { ...s, [key]: value } : s) }));
                          }} />
                        </label>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="editor-stack">
              <div className="editor-heading-row">
                <h3 className="editor-heading">Projects ({data.projects.length})</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={addProject}
                >
                  <Plus size={14} />
                  <span>Add Project</span>
                </button>
              </div>

              {data.projects.map((proj) => (
                <div key={proj.id} className="editor-card">
                  <div className="editor-card-head">
                    <strong>{proj.title || 'Untitled Project'}</strong>
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label="Delete project"
                      onClick={() => deleteProject(proj.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <label className="field">
                    <span>Title</span>
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Portrait cover URL (optional)</span>
                    <input
                      type="text"
                      placeholder="https://… or ./my-cover.jpg"
                      value={proj.coverUrl ?? ''}
                      onChange={e => updateProject(proj.id, { coverUrl: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Gallery caption (optional)</span>
                    <input type="text" value={proj.caption ?? ''}
                      placeholder="Defaults to the full description"
                      onChange={e => updateProject(proj.id, { caption: e.target.value })} />
                  </label>
                  <label className="field">
                    <span>Project description</span>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) =>
                        updateProject(proj.id, { description: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">
                    <span>Tags (comma-separated)</span>
                    <input
                      type="text"
                      value={proj.tags.join(', ')}
                      onChange={(e) =>
                        updateProject(proj.id, {
                          tags: e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <div className="field-row">
                    <label className="field">
                      <span>Live URL</span>
                      <input
                        type="url"
                        value={proj.liveUrl}
                        onChange={(e) =>
                          updateProject(proj.id, { liveUrl: e.target.value })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Repo URL</span>
                      <input
                        type="url"
                        value={proj.repoUrl}
                        onChange={(e) =>
                          updateProject(proj.id, { repoUrl: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <div className="editor-card-footer">
                    <label className="checkbox-field">
                      <input
                        type="checkbox"
                        checked={proj.featured}
                        onChange={(e) =>
                          updateProject(proj.id, { featured: e.target.checked })
                        }
                      />
                      <span>Featured</span>
                    </label>

                    <div className="gradient-dots">
                      {PROJECT_GRADIENTS.map((grad, idx) => (
                        <button
                          key={grad}
                          type="button"
                          className={`grad-dot ${proj.gradient === grad ? 'active' : ''}`}
                          style={{ background: grad }}
                          aria-label={`Gradient ${idx + 1}`}
                          onClick={() => updateProject(proj.id, { gradient: grad })}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="editor-stack">
              <div className="editor-heading-row">
                <h3 className="editor-heading">Experience</h3>
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={addExperience}
                >
                  <Plus size={14} />
                  <span>Add Role</span>
                </button>
              </div>

              <label className="field">Section title
                <input value={data.experienceTitle ?? 'Experience'} onChange={e => onUpdate(p => ({ ...p, experienceTitle: e.target.value }))} />
              </label>
              <label className="checkbox-field">
                <input type="checkbox" checked={data.experienceMotion !== false}
                  onChange={e => onUpdate(p => ({ ...p, experienceMotion: e.target.checked }))} />
                Animate timeline and roles
              </label>
              {data.experience.map((item, i) => (
                <div key={item.id} className="editor-card">
                  <div className="editor-card-head">
                    <strong>{item.role || 'Role'}</strong>
                    <OrderButtons index={i} count={data.experience.length} label={item.company}
                      move={to => onUpdate(p => ({ ...p, experience: reorder(p.experience, i, to) }))} />
                    <button
                      type="button"
                      className="icon-btn danger"
                      aria-label="Delete experience"
                      onClick={() =>
                        onUpdate((p) => ({
                          ...p,
                          experience: p.experience.filter((e) => e.id !== item.id),
                        }))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <label className="field">
                    <span>Role</span>
                    <input
                      type="text"
                      value={item.role}
                      onChange={(e) => updateExperience(item.id, { role: e.target.value })}
                    />
                  </label>
                  <div className="field-row">
                    <label className="field">
                      <span>Company</span>
                      <input
                        type="text"
                        value={item.company}
                        onChange={(e) =>
                          updateExperience(item.id, { company: e.target.value })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Period</span>
                      <input
                        type="text"
                        value={item.period}
                        onChange={(e) =>
                          updateExperience(item.id, { period: e.target.value })
                        }
                      />
                    </label>
                  </div>
                  <label className="field">
                    <span>Description</span>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        updateExperience(item.id, { description: e.target.value })
                      }
                    />
                  </label>
                  <label className="field">Tools used (comma-separated)
                    <input value={item.tools ?? ''} onChange={e => updateExperience(item.id, { tools: e.target.value })} />
                  </label>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="editor-stack">
              <div className="editor-group">
                <h3 className="editor-heading">Contact &amp; Social Links</h3>
                <label className="field">
                  <span>Email Address</span>
                  <input
                    type="email"
                    value={data.email}
                    onChange={(e) =>
                      onUpdate((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </label>
                <label className="field">
                  <span>GitHub URL</span>
                  <input
                    type="url"
                    value={data.socials.github}
                    onChange={(e) =>
                      onUpdate((p) => ({
                        ...p,
                        socials: { ...p.socials, github: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="field">
                  <span>LinkedIn URL</span>
                  <input
                    type="url"
                    value={data.socials.linkedin}
                    onChange={(e) =>
                      onUpdate((p) => ({
                        ...p,
                        socials: { ...p.socials, linkedin: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="field">
                  <span>Twitter / X URL</span>
                  <input
                    type="url"
                    value={data.socials.twitter}
                    onChange={(e) =>
                      onUpdate((p) => ({
                        ...p,
                        socials: { ...p.socials, twitter: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="field">
                  <span>Website URL</span>
                  <input
                    type="url"
                    value={data.socials.website}
                    onChange={(e) =>
                      onUpdate((p) => ({
                        ...p,
                        socials: { ...p.socials, website: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>

              <div className="editor-group">
                <h3 className="editor-heading">Backup &amp; Reset</h3>
                <div className="data-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onExport}
                  >
                    <Download size={15} />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    <span>Import JSON</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={onReset}
                  >
                    <RotateCcw size={15} />
                    <span>Reset Defaults</span>
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  hidden
                  onChange={handleFileImport}
                />
                {importStatus && <p className="status-msg">{importStatus}</p>}
              </div>
            </div>
          )}
        </div>
      </aside>

      <PfpCropModal
        imageSrc={cropSource}
        onCancel={() => setCropSource(null)}
        onConfirm={(croppedUrl) => {
          updateHero('avatarUrl', croppedUrl);
          setCropSource(null);
        }}
      />
    </div>
  );
}

function reorder<T>(list: T[], from: number, to: number) {
  const result = [...list];
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}

function OrderButtons({ index, count, label, move }: {
  index: number; count: number; label: string; move: (to: number) => void;
}) {
  return <div className="order-buttons">
    <button type="button" className="icon-btn" disabled={!index} aria-label={`Move ${label} up`} onClick={() => move(index - 1)}><ArrowUp size={15} /></button>
    <button type="button" className="icon-btn" disabled={index === count - 1} aria-label={`Move ${label} down`} onClick={() => move(index + 1)}><ArrowDown size={15} /></button>
  </div>;
}
