import type { CityId } from '../types';

export interface CityTheme {
  text: string;
  softBg: string;
  barBg: string;
  topStrip: string;
  activeTab: string;
  ring: string;
  border: string;
  gradient: string;
  hex: string;
  tagline: string;
}

export const CITY_THEMES: Record<CityId, CityTheme> = {
  all: {
    text: 'text-indigo-700',
    softBg: 'bg-indigo-50',
    barBg: 'bg-indigo-600',
    topStrip: 'bg-gradient-to-r from-sky-500 via-teal-500 to-amber-500',
    activeTab: 'bg-indigo-600 text-white shadow-sm',
    ring: 'ring-indigo-500/30',
    border: 'border-indigo-200',
    gradient: 'from-indigo-700 via-blue-700 to-teal-700',
    hex: '#4f46e5',
    tagline: 'Full state-wide hub',
  },
  chennai: {
    text: 'text-sky-700',
    softBg: 'bg-sky-50',
    barBg: 'bg-sky-600',
    topStrip: 'bg-gradient-to-r from-sky-500 to-blue-600',
    activeTab: 'bg-sky-600 text-white shadow-sm',
    ring: 'ring-sky-500/30',
    border: 'border-sky-200',
    gradient: 'from-sky-800 via-blue-700 to-indigo-700',
    hex: '#0284c7',
    tagline: 'Coastal R&D hub',
  },
  coimbatore: {
    text: 'text-teal-700',
    softBg: 'bg-teal-50',
    barBg: 'bg-teal-600',
    topStrip: 'bg-gradient-to-r from-teal-500 to-emerald-600',
    activeTab: 'bg-teal-600 text-white shadow-sm',
    ring: 'ring-teal-500/30',
    border: 'border-teal-200',
    gradient: 'from-teal-800 via-emerald-700 to-sky-800',
    hex: '#0d9488',
    tagline: 'Western academic hub',
  },
  erode: {
    text: 'text-amber-800',
    softBg: 'bg-amber-50',
    barBg: 'bg-amber-500',
    topStrip: 'bg-gradient-to-r from-amber-500 to-orange-500',
    activeTab: 'bg-amber-600 text-white shadow-sm',
    ring: 'ring-amber-500/30',
    border: 'border-amber-200',
    gradient: 'from-amber-800 via-orange-700 to-rose-800',
    hex: '#d97706',
    tagline: 'Kongu research hub',
  },
};

export const CATEGORY_THEMES: Record<
  string,
  { text: string; softBg: string; barBg: string; topStrip: string }
> = {
  national: {
    text: 'text-violet-700',
    softBg: 'bg-violet-50',
    barBg: 'bg-violet-600',
    topStrip: 'bg-gradient-to-r from-violet-600 to-indigo-500',
  },
  govt: {
    text: 'text-teal-700',
    softBg: 'bg-teal-50',
    barBg: 'bg-teal-600',
    topStrip: 'bg-gradient-to-r from-teal-600 to-emerald-500',
  },
  'au-cfr': {
    text: 'text-blue-700',
    softBg: 'bg-blue-50',
    barBg: 'bg-blue-600',
    topStrip: 'bg-gradient-to-r from-blue-600 to-sky-500',
  },
  deemed: {
    text: 'text-rose-700',
    softBg: 'bg-rose-50',
    barBg: 'bg-rose-600',
    topStrip: 'bg-gradient-to-r from-rose-600 to-pink-500',
  },
};

export const DOMAIN_THEMES: Record<
  string,
  { barBg: string; text: string; softBg: string; activeBtn: string }
> = {
  'Concrete & Geopolymer': {
    barBg: 'bg-blue-600',
    text: 'text-blue-700',
    softBg: 'bg-blue-50',
    activeBtn: 'bg-blue-600 text-white shadow-sm',
  },
  'Fiber, SCC & Precast': {
    barBg: 'bg-teal-600',
    text: 'text-teal-700',
    softBg: 'bg-teal-50',
    activeBtn: 'bg-teal-600 text-white shadow-sm',
  },
  'Seismic & Dynamics': {
    barBg: 'bg-rose-600',
    text: 'text-rose-700',
    softBg: 'bg-rose-50',
    activeBtn: 'bg-rose-600 text-white shadow-sm',
  },
  'Steel & Composites': {
    barBg: 'bg-indigo-600',
    text: 'text-indigo-700',
    softBg: 'bg-indigo-50',
    activeBtn: 'bg-indigo-600 text-white shadow-sm',
  },
  'FRP, Corrosion & Rehab': {
    barBg: 'bg-amber-600',
    text: 'text-amber-800',
    softBg: 'bg-amber-50',
    activeBtn: 'bg-amber-600 text-white shadow-sm',
  },
  'SHM, NDT & Smart Materials': {
    barBg: 'bg-violet-600',
    text: 'text-violet-700',
    softBg: 'bg-violet-50',
    activeBtn: 'bg-violet-600 text-white shadow-sm',
  },
  'Fire, Blast, Wind & Bridges': {
    barBg: 'bg-orange-600',
    text: 'text-orange-800',
    softBg: 'bg-orange-50',
    activeBtn: 'bg-orange-600 text-white shadow-sm',
  },
  'AI/ML & FEA Modeling': {
    barBg: 'bg-cyan-600',
    text: 'text-cyan-800',
    softBg: 'bg-cyan-50',
    activeBtn: 'bg-cyan-600 text-white shadow-sm',
  },
};

export function getCityTheme(city: string): CityTheme {
  if (city === 'chennai' || city === 'coimbatore' || city === 'erode' || city === 'all') {
    return CITY_THEMES[city];
  }
  return CITY_THEMES.all;
}

export function getCategoryTheme(category: string) {
  return CATEGORY_THEMES[category] || CATEGORY_THEMES['au-cfr'];
}

export function getDomainTheme(domain: string) {
  return (
    DOMAIN_THEMES[domain] || {
      barBg: 'bg-indigo-600',
      text: 'text-indigo-700',
      softBg: 'bg-indigo-50',
      activeBtn: 'bg-indigo-600 text-white shadow-sm',
    }
  );
}
