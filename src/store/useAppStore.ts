import { create } from 'zustand';
import type {
  StarPoint,
  ConversionLog,
  AppConfig,
  PrecessionParams,
  ModernStar,
  MatchPair,
  MatchStatistics,
  MatchConfig,
} from '@/types';
import { DEFAULT_MATCH_CONFIG } from '@/types';
import { convertAncientToJ2000 } from '@/engine/coordEngine';
import { runMatching, computeMatchStatistics } from '@/engine/matchingEngine';
import { BUILT_IN_MODERN_STARS } from '@/data/modernCatalog';

const STORAGE_KEY = 'astro-arch-config';

const DEFAULT_PRECESSION: PrecessionParams = {
  obliquity: 23.4393,
  epochYear: 128,
  longitudeOfPeriapsis: 102.937,
};

function loadConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AppConfig;
    }
  } catch {
    // ignore
  }
  return {
    precession: DEFAULT_PRECESSION,
    timezone: 8,
    lastUpdated: Date.now(),
  };
}

function saveConfig(config: AppConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

function recalculateStars(
  stars: StarPoint[],
  precession: PrecessionParams
): StarPoint[] {
  if (stars.length === 0) return stars;
  const result: StarPoint[] = new Array(stars.length);
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    const j2000 = convertAncientToJ2000(star.ancientCoord, precession);
    result[i] = { ...star, j2000Coord: j2000 };
  }
  return result;
}

function rematchIfNeeded(
  stars: StarPoint[],
  modernCatalog: ModernStar[],
  matchConfig: MatchConfig,
  existingPairs: MatchPair[]
): { pairs: MatchPair[]; stats: MatchStatistics } | null {
  if (existingPairs.length === 0) return null;
  const pairs = runMatching(stars, modernCatalog, matchConfig);
  const stats = computeMatchStatistics(stars, modernCatalog, pairs);
  return { pairs, stats };
}

interface AppState {
  config: AppConfig;
  stars: StarPoint[];
  logs: ConversionLog[];
  hoveredStar: StarPoint | null;
  panelCollapsed: boolean;
  logPanelHeight: number;

  modernStars: ModernStar[];
  matchPairs: MatchPair[];
  matchStats: MatchStatistics | null;
  matchConfig: MatchConfig;
  hoveredMatch: MatchPair | null;
  showModernStars: boolean;
  showMatchLines: boolean;

  setConfig: (partial: Partial<AppConfig>) => void;
  setPrecession: (partial: Partial<PrecessionParams>) => void;
  setStars: (stars: StarPoint[]) => void;
  addStar: (star: StarPoint) => void;
  addLog: (log: ConversionLog) => void;
  clearLogs: () => void;
  setHoveredStar: (star: StarPoint | null) => void;
  setPanelCollapsed: (collapsed: boolean) => void;
  setLogPanelHeight: (height: number) => void;
  updateStarJ2000: (id: string, j2000: { ra: number; dec: number }) => void;

  setModernStars: (stars: ModernStar[]) => void;
  setMatchConfig: (partial: Partial<MatchConfig>) => void;
  runMatch: () => void;
  clearMatches: () => void;
  setHoveredMatch: (match: MatchPair | null) => void;
  setShowModernStars: (show: boolean) => void;
  setShowMatchLines: (show: boolean) => void;
}

const EMPTY_STATS: MatchStatistics = {
  totalAncient: 0,
  totalModern: 0,
  matchedCount: 0,
  unmatchedAncient: 0,
  unmatchedModern: 0,
  avgAngularDistance: 0,
  medianAngularDistance: 0,
  maxAngularDistance: 0,
  minAngularDistance: 0,
  avgRaOffset: 0,
  avgDecOffset: 0,
  confidenceHistogram: {},
};

export const useAppStore = create<AppState>((set, get) => ({
  config: loadConfig(),
  stars: [],
  logs: [],
  hoveredStar: null,
  panelCollapsed: false,
  logPanelHeight: 180,

  modernStars: BUILT_IN_MODERN_STARS,
  matchPairs: [],
  matchStats: null,
  matchConfig: DEFAULT_MATCH_CONFIG,
  hoveredMatch: null,
  showModernStars: true,
  showMatchLines: true,

  setConfig: (partial) =>
    set((state) => {
      const newConfig = { ...state.config, ...partial, lastUpdated: Date.now() };
      const hasPrecessionChange = partial.precession !== undefined;
      saveConfig(newConfig);

      if (hasPrecessionChange && state.stars.length > 0) {
        const newStars = recalculateStars(state.stars, newConfig.precession);
        const rematch = rematchIfNeeded(newStars, state.modernStars, state.matchConfig, state.matchPairs);
        if (rematch) {
          return { config: newConfig, stars: newStars, matchPairs: rematch.pairs, matchStats: rematch.stats };
        }
        return { config: newConfig, stars: newStars };
      }
      return { config: newConfig };
    }),

  setPrecession: (partial) =>
    set((state) => {
      const newPrecession = { ...state.config.precession, ...partial };
      const newConfig = { ...state.config, precession: newPrecession, lastUpdated: Date.now() };
      saveConfig(newConfig);

      if (state.stars.length > 0) {
        const newStars = recalculateStars(state.stars, newPrecession);
        const rematch = rematchIfNeeded(newStars, state.modernStars, state.matchConfig, state.matchPairs);
        if (rematch) {
          return { config: newConfig, stars: newStars, matchPairs: rematch.pairs, matchStats: rematch.stats };
        }
        return { config: newConfig, stars: newStars };
      }
      return { config: newConfig };
    }),

  setStars: (stars) => set({ stars }),
  addStar: (star) => set((state) => ({ stars: [...state.stars, star] })),
  addLog: (log) => set((state) => ({ logs: [...state.logs, log] })),
  clearLogs: () => set({ logs: [] }),
  setHoveredStar: (star) => set({ hoveredStar: star }),
  setPanelCollapsed: (collapsed) => set({ panelCollapsed: collapsed }),
  setLogPanelHeight: (height) => set({ logPanelHeight: height }),
  updateStarJ2000: (id, j2000) =>
    set((state) => ({
      stars: state.stars.map((s) =>
        s.id === id ? { ...s, j2000Coord: j2000 } : s
      ),
    })),

  setModernStars: (stars) =>
    set((state) => {
      const rematch = rematchIfNeeded(state.stars, stars, state.matchConfig, state.matchPairs);
      if (rematch) {
        return { modernStars: stars, matchPairs: rematch.pairs, matchStats: rematch.stats };
      }
      return { modernStars: stars };
    }),

  setMatchConfig: (partial) =>
    set((state) => {
      const newConfig = { ...state.matchConfig, ...partial };
      const rematch = rematchIfNeeded(state.stars, state.modernStars, newConfig, state.matchPairs);
      if (rematch) {
        return { matchConfig: newConfig, matchPairs: rematch.pairs, matchStats: rematch.stats };
      }
      return { matchConfig: newConfig };
    }),

  runMatch: () => {
    const state = get();
    const pairs = runMatching(state.stars, state.modernStars, state.matchConfig);
    const stats = computeMatchStatistics(state.stars, state.modernStars, pairs);
    set({ matchPairs: pairs, matchStats: stats });
  },

  clearMatches: () => set({ matchPairs: [], matchStats: EMPTY_STATS, hoveredMatch: null }),
  setHoveredMatch: (match) => set({ hoveredMatch: match }),
  setShowModernStars: (show) => set({ showModernStars: show }),
  setShowMatchLines: (show) => set({ showMatchLines: show }),
}));
