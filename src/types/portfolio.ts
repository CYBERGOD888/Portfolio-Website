export type HeroLayout = 'kinetic' | 'editorial' | 'split' | 'centered' | 'minimal';
export type ThemeMode = 'dark' | 'light';
export type CursorStyle = 'ring' | 'spotlight' | 'dot' | 'off';

export interface StatItem {
  id: string;
  label: string;
  value: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  note?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  caption?: string;
  description: string;
  tags: string[];
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  gradient: string;
  coverUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  tools?: string;
  description: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  twitter: string;
  website: string;
}

export interface SectionVisibility {
  stats: boolean;
  about: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  contact: boolean;
}

export interface HeroConfig {
  layout: HeroLayout;
  badge: string;
  greeting: string;
  name: string;
  role: string;
  tagline: string;
  location: string;
  avatarUrl: string;
  pfpEdgeBlend: boolean;
  pfpBlendStrength: number;
  backgroundImageUrl: string;
  backgroundBlur: number;
  background3dMotion: boolean;
  paperBurn?: boolean;
  glassmorphism: boolean;
  glassBlur: number;
  glassTintOpacity: number;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  showAvailabilityDot: boolean;
}

export interface PortfolioData {
  hero: HeroConfig;
  liquidGlass?: boolean;
  githubStarsUsername: string;
  autoGithubStars: boolean;
  theme: ThemeMode;
  accentColor: string;
  cursorStyle: CursorStyle;
  aboutTitle: string;
  aboutBio: string;
  stats: StatItem[];
  skills: SkillItem[];
  skillsTitle?: string;
  skillsMotion?: boolean;
  experienceTitle?: string;
  experienceMotion?: boolean;
  projects: ProjectItem[];
  experience: ExperienceItem[];
  email: string;
  socials: SocialLinks;
  sections: SectionVisibility;
}
