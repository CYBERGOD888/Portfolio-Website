import { useState, useEffect, useCallback, useRef } from 'react';
import type { PortfolioData } from '../types/portfolio';
import { defaultPortfolio } from '../data/defaultPortfolio';
import { publicPortfolio } from '../data/publicPortfolio';
import { validPortfolio } from '../data/validatePortfolio';

function mergePortfolio(parsed: Partial<PortfolioData>) {
  const merged = {
    ...defaultPortfolio, ...parsed,
    hero: { ...defaultPortfolio.hero, ...parsed.hero },
    socials: { ...defaultPortfolio.socials, ...parsed.socials },
    sections: { ...defaultPortfolio.sections, ...parsed.sections },
  };
  if (!validPortfolio(merged)) throw new Error('Invalid portfolio');
  return merged;
}

const STORAGE_KEY = 'portfolio_customizer_v3';

function loadInitialData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return publicPortfolio;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    // Older visits saved even an untouched demo. Upgrade only its original defaults.
    if (parsed.hero?.name === 'Alex Rivera' && parsed.hero.avatarUrl === './default-pfp.svg'
        && parsed.hero.layout === 'editorial' && parsed.accentColor === '#f97316'
        && parsed.hero.role === 'Full-Stack TypeScript & React Developer'
        && parsed.hero.tagline === 'I craft fast, modern web experiences for ambitious brands — clean, considered, and unforgettable.') {
      parsed.hero.layout = 'kinetic';
      parsed.hero.role = defaultPortfolio.hero.role;
      parsed.hero.tagline = defaultPortfolio.hero.tagline;
      parsed.accentColor = defaultPortfolio.accentColor;
      if (parsed.cursorStyle === 'ring') parsed.cursorStyle = 'off';
    }
    return mergePortfolio(parsed);
  } catch {
    return publicPortfolio;
  }
}

export function usePortfolioStorage() {
  const [data, setData] = useState<PortfolioData>(loadInitialData);
  const lastDraft = useRef(data);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    // Opening the editor must never overwrite an existing draft.
    if (lastDraft.current === data) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      lastDraft.current = data;
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [data]);

  const resetPortfolio = useCallback(() => {
    setData(defaultPortfolio);
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.hero.name.toLowerCase().replace(/\s+/g, '-') || 'portfolio'}-config.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const importJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PortfolioData>;
      setData(mergePortfolio(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  return { data, setData, resetPortfolio, exportJson, importJson, storageError };
}
