import type { PortfolioData } from '../types/portfolio';
import { defaultPortfolio } from './defaultPortfolio';
import published from './published.json';

export const publicPortfolio: PortfolioData = { ...defaultPortfolio, ...published as Partial<PortfolioData> };
