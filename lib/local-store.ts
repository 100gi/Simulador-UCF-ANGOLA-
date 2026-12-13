'use client';

import { useSyncExternalStore } from 'react';
import {
  DEFAULT_UCF_VALUE_AOA,
  MANDATORY_DOCUMENTS,
  toLocalIsoDate,
} from '@/lib/traffic-data';
import {
  EXAM_DURATION_SECONDS,
  EXAM_QUESTION_COUNT,
  TOTAL_EXAM_QUESTIONS,
  generateExamBatch,
} from '@/lib/driving-exam-db';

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

// Driving Exam Store (non-repeating 50-question exams from 324,000 pool)
const DRIVING_EXAM_STORAGE_KEY = 'multacerta_ao_driving_exam_v1';

export type DrivingExamMode = 'exam' | 'study';

export interface ActiveDrivingExam {
  mode: DrivingExamMode;
  questionIds: number[];
  answers: Record<number, number>;
  flaggedIds: number[];
  currentIndex: number;
  secondsLeft: number;
  finished: boolean;
  lastScore?: number;
}

export interface DrivingExamStoreState {
  seed: number;
  cursor: number;
  totalUniqueAnswered: number;
  completedCount: number;
  bestScore: number;
  activeExam: ActiveDrivingExam | null;
}

const DEFAULT_DRIVING_EXAM_STATE: DrivingExamStoreState = {
  seed: 0x51a9c3d7,
  cursor: 0,
  totalUniqueAnswered: 0,
  completedCount: 0,
  bestScore: 0,
  activeExam: null,
};

const DEFAULT_DRIVING_EXAM_RAW = JSON.stringify(DEFAULT_DRIVING_EXAM_STATE);

function getDrivingExamRaw(): string {
  try {
    return localStorage.getItem(DRIVING_EXAM_STORAGE_KEY) ?? DEFAULT_DRIVING_EXAM_RAW;
  } catch {
    return DEFAULT_DRIVING_EXAM_RAW;
  }
}

function parseDrivingExamState(raw: string): DrivingExamStoreState {
  try {
    const parsed = JSON.parse(raw) as Partial<DrivingExamStoreState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_DRIVING_EXAM_STATE;
    return {
      seed:
        typeof parsed.seed === 'number' && parsed.seed > 0
          ? parsed.seed >>> 0
          : DEFAULT_DRIVING_EXAM_STATE.seed,
      cursor:
        typeof parsed.cursor === 'number' && parsed.cursor >= 0
          ? parsed.cursor
          : 0,
      totalUniqueAnswered:
        typeof parsed.totalUniqueAnswered === 'number' &&
        parsed.totalUniqueAnswered >= 0
          ? parsed.totalUniqueAnswered
          : 0,
      completedCount:
        typeof parsed.completedCount === 'number' && parsed.completedCount >= 0
          ? parsed.completedCount
          : 0,
      bestScore:
        typeof parsed.bestScore === 'number' && parsed.bestScore >= 0
          ? parsed.bestScore
          : 0,
      activeExam: parsed.activeExam ?? null,
    };
  } catch {
    return DEFAULT_DRIVING_EXAM_STATE;
  }
}

function saveDrivingExamState(next: DrivingExamStoreState) {
  writeStorageIfChanged(DRIVING_EXAM_STORAGE_KEY, JSON.stringify(next));
}

function startNewDrivingExam(mode: DrivingExamMode) {
  const current = parseDrivingExamState(getDrivingExamRaw());
  // Generate a persistent user seed only on first-ever exam start
  const hasStartedBefore = current.cursor > 0 || current.activeExam !== null;
  const seed = hasStartedBefore
    ? current.seed
    : (((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) ||
        0x51a9c3d7);

  const nextCursor =
    current.cursor + EXAM_QUESTION_COUNT > TOTAL_EXAM_QUESTIONS
      ? 0
      : current.cursor;
  const questionIds = generateExamBatch(
    nextCursor,
    seed,
    EXAM_QUESTION_COUNT
  );

  saveDrivingExamState({
    ...current,
    seed,
    cursor: nextCursor + EXAM_QUESTION_COUNT,
    activeExam: {
      mode,
      questionIds,
      answers: {},
      flaggedIds: [],
      currentIndex: 0,
      secondsLeft: EXAM_DURATION_SECONDS,
      finished: false,
    },
  });
}

function updateActiveDrivingExam(
  updater: (prev: ActiveDrivingExam, full: DrivingExamStoreState) => DrivingExamStoreState
) {
  const current = parseDrivingExamState(getDrivingExamRaw());
  if (!current.activeExam) return;
  saveDrivingExamState(updater(current.activeExam, current));
}

function exitActiveDrivingExam() {
  const current = parseDrivingExamState(getDrivingExamRaw());
  if (!current.activeExam) return;
  saveDrivingExamState({
    ...current,
    activeExam: null,
  });
}

export function useDrivingExamStore() {
  const raw = useSyncExternalStore(
    subscribeToStore,
    getDrivingExamRaw,
    () => DEFAULT_DRIVING_EXAM_RAW
  );

  const state = parseDrivingExamState(raw);

  return {
    state,
    startNewExam: startNewDrivingExam,
    updateActiveExam: updateActiveDrivingExam,
    exitActiveExam: exitActiveDrivingExam,
  };
}
