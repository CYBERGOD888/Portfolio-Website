import { defaultPortfolio } from './defaultPortfolio';
import type { PortfolioData } from '../types/portfolio';

function matches(value: unknown, example: unknown): boolean {
  if (Array.isArray(example)) {
    return Array.isArray(value) && value.every(item => matches(item, example[0]));
  }
  if (example && typeof example === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const obj = value as Record<string, unknown>;
    return Object.entries(example).every(([key, sample]) => matches(obj[key], sample));
  }
  return typeof value === typeof example;
}

const optionalString = (value: unknown) => value === undefined || typeof value === 'string';

export function validPortfolio(value: unknown): value is PortfolioData {
  if (!matches(value, defaultPortfolio)) return false;
  const data = value as PortfolioData;
  return ['light', 'dark'].includes(data.theme)
    && (!data.autoGithubStars || /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(data.githubStarsUsername))
    && /^#[0-9a-f]{6}$/i.test(data.accentColor)
    && ['editorial','split','minimal','kinetic','centered'].includes(data.hero.layout)
    && ['ring','spotlight','dot','off'].includes(data.cursorStyle)
    && [data.skillsTitle, data.experienceTitle].every(optionalString)
    && [data.skillsMotion, data.experienceMotion, data.hero.paperBurn, data.liquidGlass]
      .every(v => v === undefined || typeof v === 'boolean')
    && data.skills.every(s => optionalString(s.note))
    && data.experience.every(e => optionalString(e.tools))
    && data.projects.every(p => optionalString(p.coverUrl) && optionalString(p.caption));
}
