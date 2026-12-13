'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BookmarkPlus,
  Calculator,
  Car,
  Check,
  ChevronDown,
  Copy,
  Delete,
  History,
  Info,
  Landmark,
  ListChecks,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  NOTARY_CATEGORY_LABELS,
  NOTARY_FEES,
  TRAFFIC_INFRACTIONS,
  formatKwanzas,
  type NotaryCategory,
  type NotaryFeeItem,
  type SeverityLevel,
  type TrafficInfraction,
} from '@/lib/traffic-data';
import TrafficInfractionSlideshow from '@/components/TrafficInfractionSlideshow';
import {
  useCalculationHistoryStore,
  useSimulatedAoaStore,
  useUcfRateStore,
  type SavedCalculation,
} from '@/lib/local-store';

export type CalculatorMode = 'catalog' | 'manual';
export type CatalogScope = 'multas' | 'notariado';
type ValuationTier = 'min' | 'mid' | 'max';

interface SimuladorUcfViewProps {
  onNavigateToRupe: () => void;
  mode?: CalculatorMode;
  onModeChange?: (mode: CalculatorMode) => void;
  catalogScope?: CatalogScope;
  onCatalogScopeChange?: (scope: CatalogScope) => void;
  onOpenUcfConfig?: () => void;
  lockedView?: 'manual' | 'multas' | 'notariado';
}

const QUICK_SCENARIOS: {
  id: string;
  label: string;
  subtitle: string;
  ids: string[];
}[] = [
  {
    id: 'telemovel-cinto',
    label: 'Telemóvel + Cinto',
    subtitle: '2 infrações graves frequentes',
    ids: ['telemovel-conducao', 'falta-cinto-capacete'],
  },
  {
    id: 'sinal-vermelho',
    label: 'Sinal Vermelho',
    subtitle: 'Transgressão muito grave com inibição',
    ids: ['sinal-vermelho'],
  },
  {
    id: 'velocidade',
    label: 'Velocidade (> 40 km/h)',
    subtitle: 'Excesso severo de velocidade',
    ids: ['excesso-velocidade-elevado'],
  },
  {
    id: 'inspecao-estacionamento',
    label: 'Inspeção + Estac.',
    subtitle: 'Falta de inspeção e estacionamento proibido',
    ids: ['falta-inspecao', 'estacionamento-proibido'],
  },
  {
    id: 'alcool-conducao',
    label: 'Álcool ao Volante (≥ 0,6 g/l)',
    subtitle: 'Retenção da viatura e inibição de conduzir',
    ids: ['alcool-conducao'],
  },
  {
    id: 'sem-carta',
    label: 'Condução Sem Carta',
    subtitle: 'Imobilização imediata da viatura',
    ids: ['sem-carta'],
  },
  {
    id: 'contramao-ultrapassagem',
    label: 'Contramão + Ultrapassagem',
    subtitle: 'Manobras perigosas em via pública',
    ids: ['contramao', 'ultrapassagem-proibida'],
  },
  {
    id: 'velocidade-moderada',
    label: 'Velocidade (≤ 30 km/h Localidade)',
    subtitle: 'Excesso moderado em zona urbana',
    ids: ['excesso-velocidade-moderado'],
  },
  {
    id: 'stop-sem-pisca',
    label: 'STOP + Manobra Sem Pisca',
    subtitle: 'Desrespeito de prioridade e sinalização',
    ids: ['desrespeito-stop', 'manobra-sem-sinal'],
  },
  {
    id: 'equipamento-seguro',
    label: 'Triângulo, Colete + Seguro',
    subtitle: 'Equipamento obrigatório e dístico',
    ids: ['falta-triangulo-colete', 'falta-distico-seguro'],
  },
];

const UCF_BRACKETS = [
  15, 20, 25, 30, 40, 50, 60, 75, 100, 120, 150, 200, 250, 300, 400, 500, 600,
  750,
];
const KEYPAD_KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '00'];

interface SlideToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
  icon: React.ReactNode;
}

function SlideToggle({
  checked,
  onChange,
  label,
  description,
  icon,
}: SlideToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer ${
        checked
          ? 'border-amber-400/50 bg-white/[0.08] ring-1 ring-inset ring-amber-400/20'
          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
      }`}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            checked
              ? 'bg-amber-400/20 text-amber-300'
              : 'bg-white/10 text-slate-400 group-hover:text-slate-200'
          }`}
        >
          {icon}
        </span>
        <span className="flex flex-col min-w-0">
          <span className="text-xs font-bold text-white leading-snug">
            {label}
          </span>
          <span className="text-[11px] text-slate-400 leading-tight truncate">
            {description}
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          checked ? 'bg-amber-400' : 'bg-white/15'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className={`h-5 w-5 rounded-full shadow-md ${
            checked ? 'ml-auto bg-slate-950' : 'mr-auto bg-white'
          }`}
        />
      </span>
    </button>
  );
}

export default function SimuladorUcfView({
  onNavigateToRupe,
  mode: controlledMode,
  onModeChange,
  catalogScope: controlledScope,
  onCatalogScopeChange,
  onOpenUcfConfig,
  lockedView,
}: SimuladorUcfViewProps) {
  const { rate: ucfValueAoa } = useUcfRateStore();
  const { saveAmount: saveSimulatedAoa } = useSimulatedAoaStore();
  const {
    items: historyItems,
    addCalculation,
    removeCalculation,
  } = useCalculationHistoryStore();

  const [internalMode, setInternalMode] = useState<CalculatorMode>('catalog');
  const [internalScope, setInternalScope] = useState<CatalogScope>('multas');

  const mode: CalculatorMode =
    lockedView === 'manual'
      ? 'manual'
      : lockedView === 'multas' || lockedView === 'notariado'
        ? 'catalog'
        : (controlledMode ?? internalMode);

  const catalogScope: CatalogScope =
    lockedView === 'multas' || lockedView === 'notariado'
      ? lockedView
      : (controlledScope ?? internalScope);

  function setMode(next: CalculatorMode) {
    if (onModeChange) {
      onModeChange(next);
    } else {
      setInternalMode(next);
    }
  }

  function setCatalogScope(next: CatalogScope) {
    if (onCatalogScopeChange) {
      onCatalogScopeChange(next);
    } else {
      setInternalScope(next);
    }
  }

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>(
    'all'
  );
  const [notaryFilter, setNotaryFilter] = useState<NotaryCategory | 'all'>(
    'all'
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'telemovel-conducao',
  ]);
  const [selectedNotaryIds, setSelectedNotaryIds] = useState<string[]>([
    'reconhecimento-assinatura',
  ]);
  const [manualUcf, setManualUcf] = useState<string>('50');
  const [includeTenPercent, setIncludeTenPercent] = useState<boolean>(true);
  const [isRecidivist, setIsRecidivist] = useState<boolean>(false);
  const [valuationTier, setValuationTier] = useState<ValuationTier>('min');
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [bracketsOpen, setBracketsOpen] = useState<boolean>(false);
  const [scenariosOpen, setScenariosOpen] = useState<boolean>(false);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const bracketsRef = useRef<HTMLDivElement | null>(null);
  const scenariosRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!bracketsOpen && !scenariosOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (
        bracketsOpen &&
        bracketsRef.current &&
        target &&
        !bracketsRef.current.contains(target)
      ) {
        setBracketsOpen(false);
      }
      if (
        scenariosOpen &&
        scenariosRef.current &&
        target &&
        !scenariosRef.current.contains(target)
      ) {
        setScenariosOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setBracketsOpen(false);
        setScenariosOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [bracketsOpen, scenariosOpen]);

  const severityCounts = useMemo(() => {
    return {
      all: TRAFFIC_INFRACTIONS.length,
      leve: TRAFFIC_INFRACTIONS.filter((i) => i.severity === 'leve').length,
      grave: TRAFFIC_INFRACTIONS.filter((i) => i.severity === 'grave').length,
      muito_grave: TRAFFIC_INFRACTIONS.filter(
        (i) => i.severity === 'muito_grave'
      ).length,
    };
  }, []);

  const notaryCounts = useMemo(() => {
    return {
      all: NOTARY_FEES.length,
      notariado: NOTARY_FEES.filter((i) => i.category === 'notariado').length,
      automovel: NOTARY_FEES.filter((i) => i.category === 'automovel').length,
      civil_predial: NOTARY_FEES.filter(
        (i) => i.category === 'civil_predial'
      ).length,
    };
  }, []);

  const filteredInfractions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TRAFFIC_INFRACTIONS.filter((item) => {
      const matchesSeverity =
        severityFilter === 'all' || item.severity === severityFilter;
      if (!matchesSeverity) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, severityFilter]);

  const filteredNotaryFees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return NOTARY_FEES.filter((item) => {
      const matchesCat =
        notaryFilter === 'all' || item.category === notaryFilter;
      if (!matchesCat) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, notaryFilter]);

  const selectedInfractions = useMemo(() => {
    return selectedIds
      .map((id) => TRAFFIC_INFRACTIONS.find((item) => item.id === id))
      .filter((item): item is TrafficInfraction => Boolean(item));
  }, [selectedIds]);

  const selectedNotaryFees = useMemo(() => {
    return selectedNotaryIds
      .map((id) => NOTARY_FEES.find((item) => item.id === id))
      .filter((item): item is NotaryFeeItem => Boolean(item));
  }, [selectedNotaryIds]);

  const manualUcfNumber = useMemo(() => {
    const parsed = Number(manualUcf.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return Math.min(9999, parsed);
  }, [manualUcf]);

  const isNotaryCatalog = mode === 'catalog' && catalogScope === 'notariado';

  const totals = useMemo(() => {
    const recidivistMultiplier = !isNotaryCatalog && isRecidivist ? 2 : 1;
    const surchargeFactor = includeTenPercent ? 1.1 : 1;

    let minBaseUcf = 0;
    let maxBaseUcf = 0;
    let baseUcf = 0;

    if (mode === 'manual') {
      baseUcf = manualUcfNumber * recidivistMultiplier;
      minBaseUcf = baseUcf;
      maxBaseUcf = baseUcf;
    } else if (catalogScope === 'notariado') {
      minBaseUcf = selectedNotaryFees.reduce(
        (sum, item) => sum + item.minUcf,
        0
      );
      maxBaseUcf = selectedNotaryFees.reduce(
        (sum, item) => sum + item.maxUcf,
        0
      );
      const midBaseUcf = Math.round((minBaseUcf + maxBaseUcf) / 2);
      baseUcf =
        valuationTier === 'min'
          ? minBaseUcf
          : valuationTier === 'mid'
            ? midBaseUcf
            : maxBaseUcf;
    } else {
      minBaseUcf = selectedInfractions.reduce(
        (sum, item) => sum + item.minUcf * recidivistMultiplier,
        0
      );
      maxBaseUcf = selectedInfractions.reduce(
        (sum, item) => sum + item.maxUcf * recidivistMultiplier,
        0
      );
      const midBaseUcf = Math.round((minBaseUcf + maxBaseUcf) / 2);
      baseUcf =
        valuationTier === 'min'
          ? minBaseUcf
          : valuationTier === 'mid'
            ? midBaseUcf
            : maxBaseUcf;
    }

    const baseAoa = baseUcf * ucfValueAoa;
    const surchargeUcf = includeTenPercent
      ? Number((baseUcf * 0.1).toFixed(1))
      : 0;
    const surchargeAoa = includeTenPercent ? Math.round(baseAoa * 0.1) : 0;

    const finalUcf = Number((baseUcf * surchargeFactor).toFixed(1));
    const finalAoa = baseAoa + surchargeAoa;

    const minFinalAoa = Math.round(minBaseUcf * ucfValueAoa * surchargeFactor);
    const maxFinalAoa = Math.round(maxBaseUcf * ucfValueAoa * surchargeFactor);

    const breakdownSegments =
      mode === 'catalog'
        ? catalogScope === 'notariado'
          ? selectedNotaryFees.map((item) => {
              const itemUcf =
                valuationTier === 'min'
                  ? item.minUcf
                  : valuationTier === 'mid'
                    ? Math.round((item.minUcf + item.maxUcf) / 2)
                    : item.maxUcf;
              return {
                id: item.id,
                severity: 'grave' as SeverityLevel,
                ucf: itemUcf,
                pct:
                  baseUcf > 0
                    ? Math.max(5, Math.round((itemUcf / baseUcf) * 100))
                    : 0,
              };
            })
          : selectedInfractions.map((item) => {
              const itemUcf =
                valuationTier === 'min'
                  ? item.minUcf * recidivistMultiplier
                  : valuationTier === 'mid'
                    ? Math.round(
                        ((item.minUcf + item.maxUcf) / 2) * recidivistMultiplier
                      )
                    : item.maxUcf * recidivistMultiplier;
              return {
                id: item.id,
                severity: item.severity,
                ucf: itemUcf,
                pct:
                  baseUcf > 0
                    ? Math.max(5, Math.round((itemUcf / baseUcf) * 100))
                    : 0,
              };
            })
        : manualUcfNumber > 0
          ? [
              {
                id: 'manual',
                severity: 'grave' as SeverityLevel,
                ucf: baseUcf,
                pct: 100,
              },
            ]
          : [];

    const accessorySanctions =
      mode === 'catalog' && catalogScope === 'multas'
        ? selectedInfractions
            .map((item) =>
              item.accessorySanction
                ? { code: item.code, text: item.accessorySanction }
                : null
            )
            .filter((x): x is { code: string; text: string } => Boolean(x))
        : [];

    return {
      baseUcf,
      baseAoa,
      surchargeUcf,
      surchargeAoa,
      finalUcf,
      finalAoa,
      minFinalAoa,
      maxFinalAoa,
      breakdownSegments,
      accessorySanctions,
    };
  }, [
    mode,
    catalogScope,
    isNotaryCatalog,
    selectedInfractions,
    selectedNotaryFees,
    manualUcfNumber,
    isRecidivist,
    includeTenPercent,
    valuationTier,
    ucfValueAoa,
  ]);

  const sliderProgressPct = Math.min(
    100,
    Math.round((Math.min(750, manualUcfNumber) / 750) * 100)
  );

  useEffect(() => {
    saveSimulatedAoa(totals.finalAoa);
  }, [totals.finalAoa, saveSimulatedAoa]);

  function getItemDisplayedUcf(item: TrafficInfraction): number {
    const mult = isRecidivist ? 2 : 1;
    if (valuationTier === 'min') return item.minUcf * mult;
    if (valuationTier === 'max') return item.maxUcf * mult;
    return Math.round(((item.minUcf + item.maxUcf) / 2) * mult);
  }

  function getNotaryDisplayedUcf(item: NotaryFeeItem): number {
    if (valuationTier === 'min') return item.minUcf;
    if (valuationTier === 'max') return item.maxUcf;
    return Math.round((item.minUcf + item.maxUcf) / 2);
  }

  function toggleInfraction(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleNotaryFee(id: string) {
    setSelectedNotaryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applyScenario(ids: string[]) {
    setMode('catalog');
    setCatalogScope('multas');
    setSelectedIds(ids);
    setSeverityFilter('all');
    setSearchQuery('');
    const firstIndex = TRAFFIC_INFRACTIONS.findIndex(
      (item) => item.id === ids[0]
    );
    setSlideIndex(firstIndex >= 0 ? firstIndex : 0);
    setScenariosOpen(false);
  }

  function stepManualUcf(delta: number) {
    const next = Math.max(0, Math.min(5000, manualUcfNumber + delta));
    setManualUcf(next === 0 ? '' : String(next));
  }

  function appendKeypadDigit(digit: string) {
    const current = manualUcf === '0' ? '' : manualUcf;
    const candidate = `${current}${digit}`;
    const num = Number(candidate);
    if (Number.isFinite(num) && num <= 9999) {
      setManualUcf(String(num));
    }
  }

  function backspaceKeypad() {
    if (!manualUcf || manualUcf.length <= 1) {
      setManualUcf('');
      return;
    }
    setManualUcf(manualUcf.slice(0, -1));
  }

  function clearAllSelections() {
    if (mode === 'manual') {
      setManualUcf('');
    } else if (catalogScope === 'notariado') {
      setSelectedNotaryIds([]);
    } else {
      setSelectedIds([]);
    }
    setIsRecidivist(false);
  }

  function scrollToSummaryOnMobile() {
    const el = document.getElementById('resumo-coima-cockpit');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function saveCurrentCalculation() {
    if (totals.baseUcf <= 0) return;

    let primaryLabel = `Valor direto (${manualUcfNumber} UCF)`;
    let idsToSave: string[] = [];

    if (mode === 'catalog') {
      if (catalogScope === 'notariado' && selectedNotaryFees.length > 0) {
        primaryLabel =
          selectedNotaryFees.length === 1
            ? selectedNotaryFees[0].title
            : `${selectedNotaryFees[0].title} (+${selectedNotaryFees.length - 1})`;
        idsToSave = selectedNotaryIds;
      } else if (selectedInfractions.length > 0) {
        primaryLabel =
          selectedInfractions.length === 1
            ? selectedInfractions[0].title
            : `${selectedInfractions[0].title} (+${selectedInfractions.length - 1})`;
        idsToSave = selectedIds;
      }
    }

    addCalculation({
      id: `${Date.now()}`,
      label: primaryLabel,
      baseUcf: totals.baseUcf,
      finalUcf: totals.finalUcf,
      finalAoa: totals.finalAoa,
      includeTenPercent,
      isRecidivist: !isNotaryCatalog && isRecidivist,
      selectedIds: mode === 'catalog' ? idsToSave : [],
      manualUcf: mode === 'manual' ? manualUcf : '',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  }

  function loadCalculation(entry: SavedCalculation) {
    if (entry.selectedIds.length > 0) {
      const isNotaryEntry = entry.selectedIds.some((id) =>
        NOTARY_FEES.some((n) => n.id === id)
      );
      setMode('catalog');
      if (isNotaryEntry) {
        setCatalogScope('notariado');
        setSelectedNotaryIds(entry.selectedIds);
      } else {
        setCatalogScope('multas');
        setSelectedIds(entry.selectedIds);
      }
    } else {
      setMode('manual');
      setManualUcf(entry.manualUcf || String(entry.baseUcf));
    }
    setIncludeTenPercent(entry.includeTenPercent);
    setIsRecidivist(entry.isRecidivist);
  }

  function copySimulationSummary() {
    const tierLabel =
      mode === 'manual'
        ? 'Conversão direta de UCF'
        : valuationTier === 'min'
          ? 'Mínimo legal'
          : valuationTier === 'mid'
            ? 'Médio'
            : 'Máximo legal';

    const titleLine = isNotaryCatalog
      ? 'Simulador UCF Angola — Registos e Notariado'
      : 'Simulador UCF Angola — Multas (Código de Estrada)';

    const itemLines =
      mode === 'catalog'
        ? catalogScope === 'notariado'
          ? selectedNotaryFees.map(
              (i) => `- ${i.title} (${i.code}): ${i.minUcf}–${i.maxUcf} UCF`
            )
          : selectedInfractions.map(
              (i) => `- ${i.title} (${i.code}): ${i.minUcf}–${i.maxUcf} UCF`
            )
        : [`- Valor direto: ${manualUcfNumber} UCF`];

    const lines = [
      titleLine,
      `Taxa aplicada: 1 UCF = ${ucfValueAoa} Kz`,
      `Modo: ${tierLabel}${!isNotaryCatalog && isRecidivist ? ' (Reincidência 2×)' : ''}`,
      ...itemLines,
      `Valor base: ${totals.baseUcf} UCF (${formatKwanzas(totals.baseAoa)})`,
      `Adicional 10%: ${
        includeTenPercent
          ? `+${totals.surchargeUcf} UCF (+${formatKwanzas(totals.surchargeAoa)})`
          : 'Não incluído (0 Kz)'
      }`,
      `Total final: ${totals.finalUcf} UCF (${formatKwanzas(totals.finalAoa)})`,
    ];

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }

  const hasActiveItems =
    mode === 'manual'
      ? manualUcfNumber > 0
      : catalogScope === 'notariado'
        ? selectedNotaryFees.length > 0
        : selectedInfractions.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Mobile Quick Summary Strip with inline +10% toggle */}
      <div className="lg:hidden sticky top-14 z-20 -mx-4 px-4 py-2.5 bg-panel/95 backdrop-blur-lg border-b border-hairline flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex flex-col min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-base font-extrabold text-ink tabular-nums">
                {formatKwanzas(totals.finalAoa)}
              </span>
              <span className="font-mono text-xs font-bold text-gold tabular-nums">
                {totals.finalUcf} UCF
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIncludeTenPercent((prev) => !prev)}
            aria-pressed={includeTenPercent}
            className={`min-h-[36px] px-2.5 py-1 rounded-lg border font-mono text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              includeTenPercent
                ? 'border-gold bg-gold-soft text-gold'
                : 'border-hairline bg-panel-elevated text-ink-muted'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded flex items-center justify-center ${
                includeTenPercent
                  ? 'bg-gold text-slate-950'
                  : 'border border-ink-muted/50'
              }`}
            >
              {includeTenPercent && (
                <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
              )}
            </span>
            <span>+10%</span>
          </button>

          <button
            type="button"
            onClick={scrollToSummaryOnMobile}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-gold text-slate-950 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Resumo</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Mode Switcher + Focused Workspace */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Top Mode & UCF Rate Bar (hidden switcher when focused single page) */}
          {!lockedView && (
            <section
              aria-label="Modo da calculadora"
              className="p-3.5 sm:p-4 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Mode Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Modo de cálculo"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-panel-elevated border border-hairline w-full sm:w-auto sm:min-w-[340px]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'catalog'}
                    onClick={() => setMode('catalog')}
                    className={`relative min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'catalog'
                        ? 'text-slate-950'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {mode === 'catalog' && (
                      <motion.span
                        layoutId="calc-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-gold shadow-sm"
                      />
                    )}
                    <ListChecks
                      className="relative z-10 w-4 h-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="relative z-10">Tabelas Oficiais</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'manual'}
                    onClick={() => setMode('manual')}
                    className={`relative min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'manual'
                        ? 'text-slate-950'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {mode === 'manual' && (
                      <motion.span
                        layoutId="calc-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-gold shadow-sm"
                      />
                    )}
                    <Calculator
                      className="relative z-10 w-4 h-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="relative z-10">Conversor UCF</span>
                  </button>
                </div>

                {/* Official UCF Rate Control */}
                <div className="flex items-center gap-2 text-xs text-ink-muted px-1">
                  <span className="font-mono font-bold text-gold tabular-nums">
                    1 UCF = {ucfValueAoa} Kz
                  </span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenUcfConfig?.()}
                    className="font-semibold text-ink hover:text-gold transition-colors min-h-[34px] px-1 inline-flex items-center cursor-pointer"
                  >
                    Configurar UCF
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Mode Workspace: Tactile Keypad Calculator OR Compact 2-Col Catalog */}
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'manual' ? (
              <motion.section
                key="manual-mode"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Conversor rápido de UCF para Kwanzas"
                className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-5"
              >
                {/* Live Equation LCD Display */}
                <div className="p-4 sm:p-5 rounded-2xl bg-panel-elevated border border-hairline flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted font-mono tabular-nums">
                    <span>
                      {manualUcfNumber} UCF × {ucfValueAoa} Kz
                      {isRecidivist ? ' × 2' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setManualUcf('')}
                      className="font-sans font-semibold text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                    >
                      Zerar
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="relative flex-1">
                      <span className="sr-only">Valor em UCF</span>
                      <input
                        type="number"
                        min={0}
                        max={9999}
                        step={1}
                        inputMode="numeric"
                        placeholder="0"
                        value={manualUcf}
                        onChange={(e) => setManualUcf(e.target.value)}
                        className="w-full min-h-[56px] px-4 py-2 rounded-xl border border-hairline bg-panel text-ink font-mono text-3xl font-extrabold tabular-nums focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                      />
                    </label>
                    <span className="font-mono text-base font-extrabold text-gold px-2 shrink-0">
                      UCF
                    </span>
                  </div>

                  {/* Gradient Range Slider */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <input
                      type="range"
                      min={0}
                      max={750}
                      step={5}
                      value={Math.min(750, manualUcfNumber)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setManualUcf(val === 0 ? '' : String(val));
                      }}
                      aria-label="Seletor deslizante de UCF"
                      style={{
                        background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${sliderProgressPct}%, rgba(148,163,184,0.22) ${sliderProgressPct}%, rgba(148,163,184,0.22) 100%)`,
                      }}
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer accent-amber-500"
                    />
                    <div className="flex items-center justify-between text-[11px] text-ink-muted font-mono tabular-nums">
                      <span>0 UCF</span>
                      <span>750 UCF</span>
                    </div>
                  </div>
                </div>

                {/* Keypad + Official Brackets Side-by-Side */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-7 grid grid-cols-3 gap-2">
                    {KEYPAD_KEYS.map((key) => (
                      <motion.button
                        key={key}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => appendKeypadDigit(key)}
                        className="min-h-[50px] rounded-2xl border border-hairline bg-panel-elevated hover:border-gold/50 hover:bg-panel-muted font-mono text-lg font-bold text-ink transition-colors cursor-pointer"
                      >
                        {key}
                      </motion.button>
                    ))}
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={backspaceKeypad}
                      aria-label="Apagar último dígito"
                      className="min-h-[50px] rounded-2xl border border-hairline bg-panel-elevated hover:border-crimson/50 hover:text-crimson flex items-center justify-center text-ink transition-colors cursor-pointer"
                    >
                      <Delete className="w-5 h-5" aria-hidden="true" />
                    </motion.button>
                  </div>

                  <div className="md:col-span-5 flex flex-col justify-start gap-3">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepManualUcf(-10)}
                        className="min-h-[42px] rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 font-mono text-xs font-bold text-ink transition-colors cursor-pointer"
                      >
                        -10 UCF
                      </button>
                      <button
                        type="button"
                        onClick={() => stepManualUcf(10)}
                        className="min-h-[42px] rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 font-mono text-xs font-bold text-ink transition-colors cursor-pointer"
                      >
                        +10 UCF
                      </button>
                    </div>

                    <div
                      ref={bracketsRef}
                      className="relative flex flex-col gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => setBracketsOpen((prev) => !prev)}
                        aria-expanded={bracketsOpen}
                        aria-haspopup="listbox"
                        className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          bracketsOpen
                            ? 'border-gold bg-gold-soft ring-1 ring-inset ring-gold/40'
                            : 'border-hairline bg-panel-elevated hover:border-gold/50'
                        }`}
                      >
                        <span className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-ink leading-tight">
                            Escalões Rápidos
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-gold tabular-nums truncate mt-0.5">
                            {UCF_BRACKETS.includes(manualUcfNumber)
                              ? `${manualUcfNumber} UCF selecionado`
                              : '15 UCF a 750 UCF'}
                          </span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-200 ${
                            bracketsOpen ? 'rotate-180 text-gold' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {bracketsOpen && (
                          <motion.div
                            role="listbox"
                            aria-label="Lista de escalões rápidos de 15 a 750 UCF"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{
                              duration: 0.16,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="md:absolute md:left-0 md:right-0 md:top-full md:mt-1.5 z-30 rounded-2xl border border-hairline bg-panel shadow-xl overflow-hidden"
                          >
                            <div className="px-3 py-2 border-b border-hairline bg-panel-elevated flex items-center justify-between text-[11px] font-semibold text-ink-muted">
                              <span>Escalões (15 – 750 UCF)</span>
                              <span className="font-mono tabular-nums">
                                1 UCF = {ucfValueAoa} Kz
                              </span>
                            </div>

                            <div className="max-h-60 overflow-y-auto p-1.5 flex flex-col gap-1">
                              {UCF_BRACKETS.map((ucf) => {
                                const active = manualUcfNumber === ucf;
                                return (
                                  <button
                                    key={ucf}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    onClick={() => {
                                      setManualUcf(String(ucf));
                                      setBracketsOpen(false);
                                    }}
                                    className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                                      active
                                        ? 'bg-gold text-slate-950 font-extrabold shadow-sm'
                                        : 'text-ink hover:bg-panel-elevated font-semibold'
                                    }`}
                                  >
                                    <span className="font-mono tabular-nums flex items-center gap-1.5">
                                      {active && (
                                        <Check
                                          className="w-3.5 h-3.5 stroke-[2.75]"
                                          aria-hidden="true"
                                        />
                                      )}
                                      <span>{ucf} UCF</span>
                                    </span>
                                    <span
                                      className={`font-mono text-[11px] tabular-nums ${
                                        active
                                          ? 'text-slate-900'
                                          : 'text-ink-muted'
                                      }`}
                                    >
                                      {formatKwanzas(ucf * ucfValueAoa)}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.section>
            ) : (
              <motion.section
                key="catalog-mode"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Catálogo oficial em UCF"
                className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-4"
              >
                {/* Scope Switcher: Multas de Trânsito vs Registos e Notariado */}
                {!lockedView && (
                  <div
                    role="tablist"
                    aria-label="Área jurídica"
                    className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-panel-elevated border border-hairline"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={catalogScope === 'multas'}
                      onClick={() => {
                        setCatalogScope('multas');
                        setSearchQuery('');
                      }}
                      className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        catalogScope === 'multas'
                          ? 'bg-panel text-ink border border-gold/50 shadow-sm'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Car className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      <span className="truncate">Multas de Trânsito</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={catalogScope === 'notariado'}
                      onClick={() => {
                        setCatalogScope('notariado');
                        setSearchQuery('');
                      }}
                      className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        catalogScope === 'notariado'
                          ? 'bg-panel text-ink border border-gold/50 shadow-sm'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Landmark
                        className="w-4 h-4 text-gold shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">Registos e Notariado</span>
                    </button>
                  </div>
                )}

                {catalogScope === 'multas' ? (
                  <>
                    <header className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-bold text-ink tracking-tight text-balance">
                          Código de Estrada (Multas de Trânsito)
                        </h2>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Navegue pelo slideshow e clique em qualquer bloco para ver fotos, como a multa é sancionada, o motivo e como evitar.
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-gold tabular-nums">
                          {selectedIds.length} ativa(s)
                        </span>
                        {selectedIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedIds([])}
                            className="text-xs font-semibold text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                          >
                            Limpar
                          </button>
                        )}
                      </div>
                    </header>

                    {/* Hamburger Menu for Quick Traffic Scenarios */}
                    <div ref={scenariosRef} className="relative flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => setScenariosOpen((prev) => !prev)}
                        aria-expanded={scenariosOpen}
                        aria-haspopup="listbox"
                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          scenariosOpen
                            ? 'border-gold bg-panel-elevated ring-2 ring-gold/20'
                            : 'border-hairline bg-panel-elevated hover:border-gold/50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-gold-soft text-gold flex items-center justify-center shrink-0">
                            <Menu className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="flex flex-col min-w-0">
                            <span className="text-xs font-bold text-ink leading-tight">
                              Cenários
                            </span>
                            <span className="text-[11px] font-medium text-gold truncate mt-0.5">
                              {QUICK_SCENARIOS.find(
                                (s) =>
                                  s.ids.length === selectedIds.length &&
                                  s.ids.every((id) => selectedIds.includes(id))
                              )?.label ??
                                `${QUICK_SCENARIOS.length} cenários rápidos disponíveis`}
                            </span>
                          </span>
                        </span>

                        <ChevronDown
                          className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-200 ${
                            scenariosOpen ? 'rotate-180 text-gold' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {scenariosOpen && (
                          <motion.div
                            role="listbox"
                            aria-label="Menu de cenários rápidos de infrações"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{
                              duration: 0.16,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="md:absolute md:left-0 md:right-0 md:top-full md:mt-1.5 z-30 rounded-2xl border border-hairline bg-panel shadow-xl overflow-hidden"
                          >
                            <div className="px-3.5 py-2.5 border-b border-hairline bg-panel-elevated flex items-center justify-between text-[11px] font-semibold text-ink-muted">
                              <span>Cenários do Código de Estrada</span>
                              <span className="font-mono tabular-nums">
                                {QUICK_SCENARIOS.length} opções
                              </span>
                            </div>

                            <div className="max-h-72 overflow-y-auto p-1.5 flex flex-col gap-1">
                              {QUICK_SCENARIOS.map((scenario) => {
                                const isActive =
                                  scenario.ids.length === selectedIds.length &&
                                  scenario.ids.every((id) =>
                                    selectedIds.includes(id)
                                  );
                                const baseMinUcf = scenario.ids.reduce(
                                  (sum, id) => {
                                    const found = TRAFFIC_INFRACTIONS.find(
                                      (item) => item.id === id
                                    );
                                    return sum + (found?.minUcf ?? 0);
                                  },
                                  0
                                );
                                return (
                                  <button
                                    key={scenario.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isActive}
                                    onClick={() => applyScenario(scenario.ids)}
                                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                                      isActive
                                        ? 'bg-gold text-slate-950 shadow-sm'
                                        : 'text-ink hover:bg-panel-elevated'
                                    }`}
                                  >
                                    <span className="flex items-start gap-2.5 min-w-0">
                                      <span
                                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                          isActive
                                            ? 'bg-slate-950/15 text-slate-950'
                                            : 'border border-hairline bg-panel text-ink-muted'
                                        }`}
                                      >
                                        {isActive ? (
                                          <Check
                                            className="w-3.5 h-3.5 stroke-[2.75]"
                                            aria-hidden="true"
                                          />
                                        ) : (
                                          <Plus
                                            className="w-3 h-3"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </span>
                                      <span className="flex flex-col min-w-0">
                                        <span className="text-xs font-bold leading-snug truncate">
                                          {scenario.label}
                                        </span>
                                        <span
                                          className={`text-[11px] leading-snug truncate ${
                                            isActive
                                              ? 'text-slate-900/80 font-medium'
                                              : 'text-ink-muted'
                                          }`}
                                        >
                                          {scenario.subtitle}
                                        </span>
                                      </span>
                                    </span>

                                    <span
                                      className={`font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                                        isActive
                                          ? 'text-slate-950'
                                          : 'text-gold'
                                      }`}
                                    >
                                      {baseMinUcf}+ UCF
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Search & Severity Filter */}
                    <div className="flex flex-col gap-2.5">
                      <label className="relative w-full">
                        <span className="sr-only">
                          Pesquisar infração ou artigo
                        </span>
                        <Search
                          className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setSlideIndex(0);
                          }}
                          placeholder="Pesquisar infração ou artigo (ex: álcool, Art. 82.º)..."
                          className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-hairline bg-panel-elevated text-sm text-ink placeholder:text-ink-subtle focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                        />
                      </label>

                      <div
                        role="group"
                        aria-label="Filtrar por gravidade"
                        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-panel-elevated border border-hairline"
                      >
                        {(
                          [
                            { id: 'all', label: `Todas (${severityCounts.all})` },
                            {
                              id: 'leve',
                              label: `Leves (${severityCounts.leve})`,
                            },
                            {
                              id: 'grave',
                              label: `Graves (${severityCounts.grave})`,
                            },
                            {
                              id: 'muito_grave',
                              label: `M. Graves (${severityCounts.muito_grave})`,
                            },
                          ] as const
                        ).map((tab) => {
                          const active = severityFilter === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                setSeverityFilter(tab.id);
                                setSlideIndex(0);
                              }}
                              aria-pressed={active}
                              className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                                active
                                  ? 'bg-gold text-slate-950 shadow-sm'
                                  : 'text-ink-muted hover:text-ink'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Slideshow + Detailed Photographic Explanation View */}
                    <TrafficInfractionSlideshow
                      infractions={filteredInfractions}
                      selectedIds={selectedIds}
                      onToggleSelect={toggleInfraction}
                      ucfValueAoa={ucfValueAoa}
                      getDisplayedUcf={getItemDisplayedUcf}
                      isRecidivist={isRecidivist}
                      includeTenPercent={includeTenPercent}
                      slideIndex={slideIndex}
                      onSlideIndexChange={setSlideIndex}
                      onResetFilters={() => {
                        setSearchQuery('');
                        setSeverityFilter('all');
                        setSlideIndex(0);
                      }}
                    />
                  </>
                ) : (
                  <>
                    <header className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-bold text-ink tracking-tight text-balance">
                          Registos e Notariado (Emolumentos e Taxas)
                        </h2>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Consulte e some emolumentos de Cartórios Notariais e Conservatórias em UCF.
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-gold tabular-nums">
                          {selectedNotaryIds.length} ativo(s)
                        </span>
                        {selectedNotaryIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedNotaryIds([])}
                            className="text-xs font-semibold text-ink-muted hover:text-crimson transition-colors cursor-pointer"
                          >
                            Limpar
                          </button>
                        )}
                      </div>
                    </header>

                    {/* Search & Notary Category Filter */}
                    <div className="flex flex-col gap-2.5">
                      <label className="relative w-full">
                        <span className="sr-only">
                          Pesquisar ato notarial ou conservatória
                        </span>
                        <Search
                          className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Pesquisar ato, escritura, livrete ou certidão..."
                          className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-hairline bg-panel-elevated text-sm text-ink placeholder:text-ink-subtle focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                        />
                      </label>

                      <div
                        role="group"
                        aria-label="Filtrar por conservatória ou cartório"
                        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-panel-elevated border border-hairline"
                      >
                        {(
                          [
                            { id: 'all', label: `Todos (${notaryCounts.all})` },
                            {
                              id: 'notariado',
                              label: `Notariado (${notaryCounts.notariado})`,
                            },
                            {
                              id: 'automovel',
                              label: `Automóvel (${notaryCounts.automovel})`,
                            },
                            {
                              id: 'civil_predial',
                              label: `Civil/Predial (${notaryCounts.civil_predial})`,
                            },
                          ] as const
                        ).map((tab) => {
                          const active = notaryFilter === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setNotaryFilter(tab.id)}
                              aria-pressed={active}
                              className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                                active
                                  ? 'bg-gold text-slate-950 shadow-sm'
                                  : 'text-ink-muted hover:text-ink'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2-Column Notary Fees Grid */}
                    {filteredNotaryFees.length === 0 ? (
                      <div className="py-10 text-center flex flex-col items-center gap-2 rounded-2xl bg-panel-elevated border border-hairline">
                        <p className="text-sm font-bold text-ink">
                          Nenhum ato emolumentar encontrado
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setNotaryFilter('all');
                          }}
                          className="mt-2 min-h-[38px] px-4 py-1.5 rounded-xl bg-panel-muted text-xs font-semibold text-ink hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          Limpar filtros
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {filteredNotaryFees.map((item) => {
                          const isSelected = selectedNotaryIds.includes(
                            item.id
                          );
                          const liveUcf = getNotaryDisplayedUcf(item);
                          const liveAoa = liveUcf * ucfValueAoa;
                          return (
                            <motion.button
                              key={item.id}
                              type="button"
                              onClick={() => toggleNotaryFee(item.id)}
                              aria-pressed={isSelected}
                              whileTap={{ scale: 0.985 }}
                              transition={{ duration: 0.12 }}
                              className={`w-full text-left p-3.5 rounded-2xl border transition-all duration-150 flex flex-col justify-between gap-2.5 cursor-pointer ${
                                isSelected
                                  ? 'border-gold bg-gold-soft ring-1 ring-inset ring-gold/40'
                                  : 'border-hairline bg-panel-elevated hover:border-gold/45'
                              }`}
                            >
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 text-ink-muted min-w-0">
                                    <Landmark
                                      className="w-3.5 h-3.5 text-gold shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="text-[11px] font-bold text-gold truncate">
                                      {NOTARY_CATEGORY_LABELS[item.category]}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[11px] font-semibold truncate">
                                      {item.code}
                                    </span>
                                  </div>
                                  <span
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 ${
                                      isSelected
                                        ? 'bg-gold text-slate-950'
                                        : 'border border-hairline bg-panel text-ink-muted'
                                    }`}
                                  >
                                    {isSelected ? (
                                      <Check
                                        className="w-3.5 h-3.5 stroke-[2.75]"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Plus
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </span>
                                </div>

                                <span className="text-[13px] font-bold text-ink leading-snug">
                                  {item.title}
                                </span>
                                <span className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                                  {item.description}
                                </span>
                              </div>

                              <div className="pt-2 border-t border-hairline flex items-baseline justify-between gap-2">
                                <span className="font-mono text-xs font-extrabold text-gold tabular-nums">
                                  {formatKwanzas(liveAoa)}
                                </span>
                                <span className="font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
                                  {liveUcf} UCF
                                </span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Compact Above-the-Fold Obsidian Cockpit */}
        <aside
          id="resumo-coima-cockpit"
          aria-label="Resumo do cálculo"
          className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col gap-3.5 scroll-mt-20"
        >
          <div className="p-5 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 ring-1 ring-inset ring-white/5 flex flex-col gap-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-amber-400 tracking-wide">
                  {mode === 'manual'
                    ? 'Conversor Rápido · UCF ↔ Kz'
                    : catalogScope === 'notariado'
                      ? 'Registos e Notariado · Emolumentos'
                      : 'Simulador Oficial · Código de Estrada'}
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  {isNotaryCatalog ? 'Resumo Emolumentar' : 'Resumo da Coima'}
                </h2>
              </div>
              {hasActiveItems && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={saveCurrentCalculation}
                    title="Guardar cálculo no histórico"
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    {savedNotice ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Guardado</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">Guardar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={copySimulationSummary}
                    title="Copiar resumo"
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Copiar</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={clearAllSelections}
                    aria-label="Limpar cálculo"
                    className="min-h-[34px] px-2 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-300 hover:text-white transition-colors inline-flex items-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* Focal Readout + 3-Column Breakdown */}
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-slate-400">
                  {mode === 'manual'
                    ? 'Total calculado'
                    : `Total (${
                        valuationTier === 'min'
                          ? 'Mínimo'
                          : valuationTier === 'mid'
                            ? 'Médio'
                            : 'Máximo'
                      })`}
                </span>
                <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                  {totals.finalUcf} UCF
                </span>
              </div>

              <motion.div
                key={totals.finalAoa}
                initial={{ opacity: 0.65, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-white tabular-nums"
              >
                {formatKwanzas(totals.finalAoa)}
              </motion.div>

              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/10">
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">Base</span>
                  <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                    {formatKwanzas(totals.baseAoa)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[11px] text-slate-400">
                    Adicional 10%
                  </span>
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      includeTenPercent ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  >
                    {includeTenPercent
                      ? `+${formatKwanzas(totals.surchargeAoa)}`
                      : '0 Kz'}
                  </span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[11px] text-slate-400">Final</span>
                  <span className="font-mono text-xs font-extrabold text-white tabular-nums">
                    {formatKwanzas(totals.finalAoa)}
                  </span>
                </div>
              </div>

              {totals.breakdownSegments.length > 0 && (
                <div
                  className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden flex gap-0.5"
                  aria-hidden="true"
                >
                  {totals.breakdownSegments.map((seg) => (
                    <div
                      key={seg.id}
                      style={{ width: `${seg.pct}%` }}
                      className={`h-full transition-all duration-300 ${
                        seg.severity === 'muito_grave'
                          ? 'bg-red-500'
                          : seg.severity === 'grave'
                            ? 'bg-amber-400'
                            : 'bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}

              {mode === 'catalog' && (
                <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                  Intervalo de referência: {formatKwanzas(totals.minFinalAoa)} –{' '}
                  {formatKwanzas(totals.maxFinalAoa)}
                </p>
              )}
            </div>

            {/* Escalão Selector */}
            {mode === 'catalog' && (
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/10 border border-white/10">
                {(
                  [
                    { id: 'min', label: 'Mínimo' },
                    { id: 'mid', label: 'Médio' },
                    { id: 'max', label: 'Máximo' },
                  ] as const
                ).map((tier) => {
                  const active = valuationTier === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setValuationTier(tier.id)}
                      aria-pressed={active}
                      className={`min-h-[36px] px-2 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950 shadow-sm'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Calculator Options: 10% Check/Uncheck & Reincidência Slide */}
            <div className="flex flex-col gap-2">
              <label
                className={`group w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer select-none ${
                  includeTenPercent
                    ? 'border-amber-400/50 bg-white/[0.08] ring-1 ring-inset ring-amber-400/20'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={includeTenPercent}
                  onChange={(e) => setIncludeTenPercent(e.target.checked)}
                  className="sr-only"
                />
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      includeTenPercent
                        ? 'bg-amber-400 border-amber-400 text-slate-950'
                        : 'border-slate-500 bg-white/5 text-transparent group-hover:border-slate-300'
                    }`}
                  >
                    <Check
                      className="w-3.5 h-3.5 stroke-[3]"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-white leading-snug">
                      Acrescentar 10% (Adicional legal)
                    </span>
                    <span className="text-[11px] text-slate-400 leading-tight truncate">
                      {isNotaryCatalog
                        ? 'Marcar ou desmarcar participação emolumentar'
                        : 'Marcar ou desmarcar taxa provincial'}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                    includeTenPercent ? 'text-amber-400' : 'text-slate-400'
                  }`}
                >
                  +10%
                </span>
              </label>

              {!isNotaryCatalog && (
                <SlideToggle
                  checked={isRecidivist}
                  onChange={setIsRecidivist}
                  label="Reincidência na infração (2×)"
                  description="Duplica os limites da coima base"
                  icon={<Scale className="w-4 h-4" aria-hidden="true" />}
                />
              )}
            </div>

            {/* Compact Selected Items */}
            {hasActiveItems && (
              <div className="flex flex-col gap-1.5">
                {mode === 'manual' ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.07] text-xs">
                    <span className="font-semibold text-white truncate">
                      Valor direto ({manualUcfNumber} UCF × {ucfValueAoa} Kz)
                    </span>
                    <button
                      type="button"
                      onClick={() => setManualUcf('')}
                      aria-label="Zerar valor manual"
                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : catalogScope === 'notariado' ? (
                  <ul className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {selectedNotaryFees.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.07] text-xs"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="truncate font-semibold text-white">
                            {item.title}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                            {item.code} · {getNotaryDisplayedUcf(item)} UCF
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleNotaryFee(item.id)}
                          aria-label={`Remover ${item.title}`}
                          className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {selectedInfractions.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.07] text-xs"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="truncate font-semibold text-white">
                            {item.title}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                            {item.code} · {getItemDisplayedUcf(item)} UCF
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleInfraction(item.id)}
                          aria-label={`Remover ${item.title}`}
                          className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Accessory Sanctions Alert */}
            {totals.accessorySanctions.length > 0 && (
              <div className="p-3 rounded-2xl bg-red-950/50 border border-red-500/30 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-red-300">
                  <AlertTriangle
                    className="w-3.5 h-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Sanções acessórias previstas</span>
                </div>
                <ul className="flex flex-col gap-0.5 text-[11px] text-slate-300 leading-snug">
                  {totals.accessorySanctions.map((sanction, idx) => (
                    <li key={`${sanction.code}-${idx}`}>
                      <strong className="text-white font-semibold">
                        {sanction.code}:
                      </strong>{' '}
                      {sanction.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action CTA transferring simulated amount to RUPE guide */}
            <button
              type="button"
              onClick={onNavigateToRupe}
              className="min-h-[46px] w-full px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer shadow-sm"
            >
              <span>Transferir Valor para Guia RUPE</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Saved Calculation History */}
          {historyItems.length > 0 && (
            <div className="p-4 rounded-2xl border border-hairline bg-panel flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
                  <History
                    className="w-3.5 h-3.5 text-gold"
                    aria-hidden="true"
                  />
                  <span>Cálculos guardados</span>
                </span>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {historyItems.length}/5
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                {historyItems.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2.5 rounded-xl bg-panel-elevated border border-hairline flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => loadCalculation(entry)}
                      className="flex-1 text-left min-w-0 cursor-pointer"
                    >
                      <span className="block text-xs font-semibold text-ink truncate">
                        {entry.label}
                      </span>
                      <span className="block font-mono text-[11px] text-ink-muted tabular-nums">
                        {entry.finalUcf} UCF · {formatKwanzas(entry.finalAoa)}
                        {entry.includeTenPercent ? ' (+10%)' : ' (Base)'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCalculation(entry.id)}
                      aria-label="Apagar cálculo guardado"
                      className="p-1.5 rounded-lg text-ink-muted hover:text-crimson transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-ink-muted px-1 leading-relaxed">
            Nota informativa: Cálculo baseado em 1 UCF = {ucfValueAoa} Kz e nas tabelas oficiais vigentes em Angola, incluindo o adicional de 10% quando marcado.
          </p>
        </aside>
      </div>
    </div>
  );
}
