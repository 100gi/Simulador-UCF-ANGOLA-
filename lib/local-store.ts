'use client';

import { useSyncExternalStore } from 'react';
import {
  DEFAULT_UCF_VALUE_AOA,
  MANDATORY_DOCUMENTS,
  toLocalIsoDate,
} from '@/lib/traffic-data';

const CHECKLIST_STORAGE_KEY = 'multacerta_ao_checklist_v1';
const INFRACTION_DATE_STORAGE_KEY = 'multacerta_ao_infraction_date_v1';
const SIMULATED_AOA_STORAGE_KEY = 'multacerta_ao_simulated_aoa_v1';
const UCF_RATE_STORAGE_KEY = 'multacerta_ao_ucf_rate_v1';
const HISTORY_STORAGE_KEY = 'multacerta_ao_calc_history_v1';
const THEME_STORAGE_KEY = 'multacerta_ao_theme_v1';
const LOCAL_STORAGE_EVENT = 'multacerta-local-storage';

export interface SavedCalculation {
  id: string;
  label: string;
  baseUcf: number;
  finalUcf: number;
  finalAoa: number;
  includeTenPercent: boolean;
  isRecidivist: boolean;
  selectedIds: string[];
  manualUcf: string;
}

export const DEFAULT_CHECKLIST_MAP: Record<string, boolean> = Object.fromEntries(
  MANDATORY_DOCUMENTS.map((doc) => [doc.id, doc.defaultChecked])
);

const DEFAULT_CHECKLIST_RAW = JSON.stringify(DEFAULT_CHECKLIST_MAP);

function subscribeToStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(LOCAL_STORAGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(LOCAL_STORAGE_EVENT, handler);
  };
}

function notifyStoreChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(LOCAL_STORAGE_EVENT));
  }
}

function writeStorageIfChanged(key: string, nextValue: string): boolean {
  try {
    const prevValue = localStorage.getItem(key);
    if (prevValue === nextValue) return false;
    localStorage.setItem(key, nextValue);
    notifyStoreChanged();
    return true;
  } catch {
    return false;
  }
}

// Checklist store
function getChecklistRaw(): string {
  try {
    return localStorage.getItem(CHECKLIST_STORAGE_KEY) ?? DEFAULT_CHECKLIST_RAW;
  } catch {
    return DEFAULT_CHECKLIST_RAW;
  }
}

function saveChecklistMap(next: Record<string, boolean>) {
  writeStorageIfChanged(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
}

export function useChecklistStore() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    getChecklistRaw,
    () => DEFAULT_CHECKLIST_RAW
  );

  let map: Record<string, boolean> = DEFAULT_CHECKLIST_MAP;
  try {
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    if (parsed && typeof parsed === 'object') {
      map = { ...DEFAULT_CHECKLIST_MAP, ...parsed };
    }
  } catch {
    map = DEFAULT_CHECKLIST_MAP;
  }

  return { map, saveMap: saveChecklistMap };
}

// Infraction Date store
function getDateRaw(): string {
  try {
    const saved = localStorage.getItem(INFRACTION_DATE_STORAGE_KEY);
    if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) {
      return saved;
    }
  } catch {
    // Ignore read errors
  }
  return toLocalIsoDate(new Date());
}

function saveInfractionDate(nextDate: string) {
  writeStorageIfChanged(INFRACTION_DATE_STORAGE_KEY, nextDate);
}

export function useInfractionDateStore() {
  const dateIso = useSyncExternalStore(
    subscribeToStore,
    getDateRaw,
    () => ''
  );

  return { dateIso, saveDate: saveInfractionDate };
}

// Simulated Kwanza amount shared between Simulator and RUPE Slip
function getSimulatedAoaRaw(): string {
  try {
    return localStorage.getItem(SIMULATED_AOA_STORAGE_KEY) ?? '4840';
  } catch {
    return '4840';
  }
}

function saveSimulatedAoa(nextAmount: number) {
  const serialized = String(Math.round(Math.max(0, nextAmount)));
  writeStorageIfChanged(SIMULATED_AOA_STORAGE_KEY, serialized);
}

export function useSimulatedAoaStore() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    getSimulatedAoaRaw,
    () => '4840'
  );

  const amount = Number(raw);
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 4840;

  return { amount: safeAmount, saveAmount: saveSimulatedAoa };
}

// Global UCF Rate store (default 88 Kz)
function getUcfRateRaw(): string {
  try {
    return (
      localStorage.getItem(UCF_RATE_STORAGE_KEY) ??
      String(DEFAULT_UCF_VALUE_AOA)
    );
  } catch {
    return String(DEFAULT_UCF_VALUE_AOA);
  }
}

function saveUcfRate(nextRate: number) {
  if (!Number.isFinite(nextRate) || nextRate <= 0) return;
  writeStorageIfChanged(UCF_RATE_STORAGE_KEY, String(nextRate));
}

export function useUcfRateStore() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    getUcfRateRaw,
    () => String(DEFAULT_UCF_VALUE_AOA)
  );

  const parsed = Number(raw);
  const rate =
    Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_UCF_VALUE_AOA;

  return { rate, saveRate: saveUcfRate };
}

// Saved Calculations History store
function getHistoryRaw(): string {
  try {
    return localStorage.getItem(HISTORY_STORAGE_KEY) ?? '[]';
  } catch {
    return '[]';
  }
}

function parseHistory(raw: string): SavedCalculation[] {
  try {
    const parsed = JSON.parse(raw) as SavedCalculation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function addSavedCalculation(entry: SavedCalculation) {
  const current = parseHistory(getHistoryRaw());
  const next = [entry, ...current.filter((i) => i.id !== entry.id)].slice(0, 5);
  writeStorageIfChanged(HISTORY_STORAGE_KEY, JSON.stringify(next));
}

function removeSavedCalculation(id: string) {
  const current = parseHistory(getHistoryRaw());
  const next = current.filter((i) => i.id !== id);
  writeStorageIfChanged(HISTORY_STORAGE_KEY, JSON.stringify(next));
}

export function useCalculationHistoryStore() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    getHistoryRaw,
    () => '[]'
  );

  const items = parseHistory(raw);

  return {
    items,
    addCalculation: addSavedCalculation,
    removeCalculation: removeSavedCalculation,
  };
}

// Theme store ('dark' | 'light')
export type AppTheme = 'dark' | 'light';

function getThemeRaw(): string {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function setThemePreference(next: AppTheme) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', next === 'dark');
  }
  writeStorageIfChanged(THEME_STORAGE_KEY, next);
}

export function useThemeStore() {
  const theme = useSyncExternalStore(
    subscribeToStore,
    getThemeRaw,
    () => 'dark'
  ) as AppTheme;

  return { theme, setTheme: setThemePreference };
}
