import type { PortfolioData } from '../types/portfolio';

export const ACCENT_PRESETS = [
  { name: 'Iris', value: '#8975ff' },
  { name: 'Studio Orange', value: '#f97316' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Violet', value: '#8b5cf6' },
];

export const PROJECT_GRADIENTS = [
  'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  'linear-gradient(135deg, #f43f5e 0%, #fb7185 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
];

export const HERO_BG_PRESETS = [
  {
    name: 'None',
    value: '',
  },
  {
    name: 'iOS 18 Mesh',
    value:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 700'%3E%3Cdefs%3E%3CradialGradient id='a' cx='20%25' cy='25%25' r='60%25'%3E%3Cstop offset='0%25' stop-color='%236366f1'/%3E%3Cstop offset='100%25' stop-color='%23090b10' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='b' cx='82%25' cy='30%25' r='55%25'%3E%3Cstop offset='0%25' stop-color='%2306b6d4'/%3E%3Cstop offset='100%25' stop-color='%23090b10' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='c' cx='55%25' cy='85%25' r='60%25'%3E%3Cstop offset='0%25' stop-color='%23ec4899'/%3E%3Cstop offset='100%25' stop-color='%23090b10' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='1200' height='700' fill='%230b1020'/%3E%3Crect width='1200' height='700' fill='url(%23a)'/%3E%3Crect width='1200' height='700' fill='url(%23b)'/%3E%3Crect width='1200' height='700' fill='url(%23c)'/%3E%3C/svg%3E",
  },
  {
    name: 'Aurora Borealis',
    value:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 700'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23042f2e'/%3E%3Cstop offset='50%25' stop-color='%230f172a'/%3E%3Cstop offset='100%25' stop-color='%231e1b4b'/%3E%3C/linearGradient%3E%3CradialGradient id='a1' cx='30%25' cy='35%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%2310b981' stop-opacity='0.75'/%3E%3Cstop offset='100%25' stop-color='%2310b981' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='a2' cx='75%25' cy='60%25' r='55%25'%3E%3Cstop offset='0%25' stop-color='%238b5cf6' stop-opacity='0.7'/%3E%3Cstop offset='100%25' stop-color='%238b5cf6' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='1200' height='700' fill='url(%23g)'/%3E%3Crect width='1200' height='700' fill='url(%23a1)'/%3E%3Crect width='1200' height='700' fill='url(%23a2)'/%3E%3C/svg%3E",
  },
  {
    name: 'Sunset Glass',
    value:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 700'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%234c1d95'/%3E%3Cstop offset='50%25' stop-color='%23be185d'/%3E%3Cstop offset='100%25' stop-color='%23f59e0b'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='700' fill='url(%23s)'/%3E%3Ccircle cx='280' cy='180' r='220' fill='rgba(255,255,255,0.12)'/%3E%3Ccircle cx='920' cy='520' r='260' fill='rgba(15,23,42,0.22)'/%3E%3C/svg%3E",
  },
];

export const defaultPortfolio: PortfolioData = {
  githubStarsUsername: 'CYBERGOD888',
  autoGithubStars: true,
  theme: 'dark',
  accentColor: '#8975ff',
  cursorStyle: 'off',
  hero: {
    layout: 'kinetic',
    badge: 'Available for projects',
    greeting: "Hi, I'm",
    name: 'Alex Rivera',
    role: 'Full-Stack Developer',
    tagline:
      'I build fast, accessible web apps with React and TypeScript, from the first prototype to production.',
    location: 'San Francisco, CA',
    avatarUrl: './default-pfp.svg',
    pfpEdgeBlend: true,
    pfpBlendStrength: 65,
    backgroundImageUrl: '',
    backgroundBlur: 0,
    background3dMotion: true,
    glassmorphism: false,
    glassBlur: 24,
    glassTintOpacity: 0.48,
    primaryCtaLabel: 'View Projects',
    primaryCtaHref: '#projects',
    secondaryCtaLabel: 'Get in Touch',
    secondaryCtaHref: '#contact',
    showAvailabilityDot: true,
  },
  aboutTitle: 'Crafting software that feels effortless',
  aboutBio:
    "I'm a product-minded engineer specializing in TypeScript, React, and modern web platforms. Over the past 5+ years, I've helped startups and teams ship design systems, real-time dashboards, and developer tools from zero to scale.",
  stats: [
    { id: 'stat-1', label: 'Years Experience', value: '5+' },
    { id: 'stat-2', label: 'Projects Shipped', value: '32' },
    { id: 'stat-3', label: 'Open Source Stars', value: '1.4k' },
    { id: 'stat-4', label: 'Client Satisfaction', value: '100%' },
  ],
  skills: [
    { id: 'sk-1', name: 'TypeScript', category: 'Frontend' },
    { id: 'sk-2', name: 'React.js', category: 'Frontend' },
    { id: 'sk-3', name: 'Next.js', category: 'Frontend' },
    { id: 'sk-4', name: 'Tailwind CSS', category: 'Frontend' },
    { id: 'sk-5', name: 'Node.js', category: 'Backend' },
    { id: 'sk-6', name: 'PostgreSQL', category: 'Backend' },
    { id: 'sk-7', name: 'GraphQL', category: 'Backend' },
    { id: 'sk-8', name: 'Docker', category: 'DevOps' },
    { id: 'sk-9', name: 'Git & CI/CD', category: 'DevOps' },
    { id: 'sk-10', name: 'Figma', category: 'Design' },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'PulseBoard Analytics',
      description:
        'Real-time SaaS telemetry dashboard with customizable widgets, WebSocket streaming, and sub-second filtering across millions of events.',
      tags: ['React', 'TypeScript', 'WebSockets', 'D3.js'],
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      featured: true,
      gradient: PROJECT_GRADIENTS[0],
    },
    {
      id: 'proj-2',
      title: 'Prism Design System',
      description:
        'Accessible React component library with 40+ headless primitives, token-driven theming, and automated visual regression tests.',
      tags: ['TypeScript', 'React', 'Storybook', 'CSS Variables'],
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      featured: true,
      gradient: PROJECT_GRADIENTS[1],
    },
    {
      id: 'proj-3',
      title: 'CloudNote Sync',
      description:
        'Local-first markdown workspace with CRDT conflict resolution, keyboard-first command palette, and instant full-text search.',
      tags: ['React', 'IndexedDB', 'Node.js', 'PWA'],
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      featured: false,
      gradient: PROJECT_GRADIENTS[2],
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Frontend Engineer',
      company: 'Horizon Labs',
      period: '2024 — Present',
      description:
        'Leading the core web platform team, architecting micro-frontends in React & TypeScript, and cutting bundle size by 42%.',
    },
    {
      id: 'exp-2',
      role: 'Full-Stack Developer',
      company: 'Nova Studio',
      period: '2021 — 2024',
      description:
        'Built end-to-end client web applications, REST/GraphQL APIs, and interactive data visualizations for fintech and AI startups.',
    },
    {
      id: 'exp-3',
      role: 'Frontend Developer',
      company: 'PixelCraft',
      period: '2019 — 2021',
      description:
        'Developed responsive marketing sites, e-commerce storefronts, and reusable UI component libraries.',
    },
  ],
  email: 'alex.rivera@example.com',
  socials: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://x.com',
    website: 'https://example.com',
  },
  sections: {
    stats: true,
    about: true,
    skills: true,
    projects: true,
    experience: true,
    contact: true,
  },
};
