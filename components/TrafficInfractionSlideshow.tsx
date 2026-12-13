'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Info,
  Plus,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import {
  SEVERITY_META,
  formatKwanzas,
  type InfractionPhotoKey,
  type SeverityLevel,
  type TrafficInfraction,
} from '@/lib/traffic-data';

import photoParking from '@/src/assets/images/infraction_parking_urban_1797067456736.jpg';
import photoPhoneSeatbelt from '@/src/assets/images/infraction_phone_seatbelt_1797067456859.jpg';
import photoSpeed from '@/src/assets/images/infraction_speed_radar_1797067458266.jpg';
import photoRedlight from '@/src/assets/images/infraction_redlight_intersection_1797067457877.jpg';
import photoStopCheck from '@/src/assets/images/blog_traffic_stop_angola_1797036690185.jpg';
import photoDocsKit from '@/src/assets/images/driver_compliance_kit_1797031434993.jpg';
import photoRoadAccident from '@/src/assets/images/hero_luanda_road_1797031434849.jpg';

const PHOTO_MAP: Record<
  InfractionPhotoKey,
  { src: StaticImageData; alt: string }
> = {
  parking: {
    src: photoParking,
    alt: 'Viatura estacionada junto a sinalização urbana de proibição e passadeira',
  },
  phone_seatbelt: {
    src: photoPhoneSeatbelt,
    alt: 'Interior de automóvel destacando cinto de segurança e uso proibido de telemóvel ao volante',
  },
  speed: {
    src: photoSpeed,
    alt: 'Via rápida angolana com controlo de velocidade por radar e sinalização rodoviária',
  },
  redlight: {
    src: photoRedlight,
    alt: 'Cruzamento urbano com semáforo vermelho e linha de paragem obrigatória',
  },
  stop_check: {
    src: photoStopCheck,
    alt: 'Fiscalização rodoviária em via urbana com verificação documental de condutor',
  },
  docs_kit: {
    src: photoDocsKit,
    alt: 'Documentação obrigatória de circulação e equipamento de segurança automóvel',
  },
  road_accident: {
    src: photoRoadAccident,
    alt: 'Circulação rodoviária segura em avenida urbana movimentada de Luanda',
  },
};

const SLIDE_SIZE = 1;
const AUTO_PLAY_MS = 3000;

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 44 : -44,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -44 : 44,
  }),
};

interface TrafficInfractionSlideshowProps {
  infractions: TrafficInfraction[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  ucfValueAoa: number;
  getDisplayedUcf: (item: TrafficInfraction) => number;
  isRecidivist: boolean;
  includeTenPercent: boolean;
  slideIndex: number;
  onSlideIndexChange: (nextIndex: number) => void;
  onResetFilters: () => void;
}

function SeverityDotLabel({
  severity,
  onDark = false,
}: {
  severity: SeverityLevel;
  onDark?: boolean;
}) {
  const textColor = onDark
    ? severity === 'muito_grave'
      ? 'text-red-300'
      : severity === 'grave'
        ? 'text-amber-300'
        : 'text-emerald-300'
    : severity === 'muito_grave'
      ? 'text-crimson'
      : severity === 'grave'
        ? 'text-gold'
        : 'text-emerald-accent';

  const Icon =
    severity === 'muito_grave'
      ? ShieldAlert
      : severity === 'grave'
        ? AlertTriangle
        : Info;

  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide ${textColor}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{SEVERITY_META[severity].label}</span>
    </span>
  );
}

export default function TrafficInfractionSlideshow({
  infractions,
  selectedIds,
  onToggleSelect,
  ucfValueAoa,
  getDisplayedUcf,
  isRecidivist,
  includeTenPercent,
  slideIndex,
  onSlideIndexChange,
  onResetFilters,
}: TrafficInfractionSlideshowProps) {
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const slides = useMemo(() => {
    const grouped: TrafficInfraction[][] = [];
    for (let i = 0; i < infractions.length; i += SLIDE_SIZE) {
      grouped.push(infractions.slice(i, i + SLIDE_SIZE));
    }
    return grouped;
  }, [infractions]);

  const totalSlides = slides.length;
  const safeSlideIndex =
    totalSlides > 0 ? Math.min(Math.max(0, slideIndex), totalSlides - 1) : 0;
  const activeSlideItems = slides[safeSlideIndex] ?? [];

  const inspectedIndex = inspectedId
    ? infractions.findIndex((item) => item.id === inspectedId)
    : -1;
  const inspectedItem =
    inspectedIndex >= 0 ? infractions[inspectedIndex] : null;

  const shouldAutoAdvance = Boolean(
    !inspectedItem && totalSlides > 1 && !isHovered
  );

  useEffect(() => {
    if (!shouldAutoAdvance) return;
    const timer = window.setTimeout(() => {
      setDirection(1);
      onSlideIndexChange((safeSlideIndex + 1) % totalSlides);
    }, AUTO_PLAY_MS);

    return () => window.clearTimeout(timer);
  }, [shouldAutoAdvance, safeSlideIndex, totalSlides, onSlideIndexChange]);

  function goPrev() {
    if (totalSlides <= 1) return;
    setDirection(-1);
    onSlideIndexChange((safeSlideIndex - 1 + totalSlides) % totalSlides);
  }

  function goNext() {
    if (totalSlides <= 1) return;
    setDirection(1);
    onSlideIndexChange((safeSlideIndex + 1) % totalSlides);
  }

  function goToSlide(targetIndex: number) {
    if (targetIndex === safeSlideIndex || totalSlides <= 1) return;
    setDirection(targetIndex > safeSlideIndex ? 1 : -1);
    onSlideIndexChange(targetIndex);
  }

  function markPhotoFailed(key: InfractionPhotoKey) {
    setFailedPhotos((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }

  function openDetail(itemId: string) {
    setInspectedId(itemId);
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function closeDetail() {
    setInspectedId(null);
  }

  function stepDetail(delta: number) {
    if (inspectedIndex < 0 || infractions.length === 0) return;
    const nextIdx =
      (inspectedIndex + delta + infractions.length) % infractions.length;
    setDirection(delta >= 0 ? 1 : -1);
    setInspectedId(infractions[nextIdx].id);
    onSlideIndexChange(Math.floor(nextIdx / SLIDE_SIZE));
  }

  if (infractions.length === 0) {
    return (
      <div className="py-10 text-center flex flex-col items-center gap-2 rounded-2xl bg-panel-elevated border border-hairline">
        <p className="text-sm font-bold text-ink">
          Nenhuma infração encontrada
        </p>
        <p className="text-xs text-ink-muted">
          Tente outro termo ou limpe o filtro de gravidade.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-2 min-h-[40px] px-4 py-1.5 rounded-xl bg-panel-muted text-xs font-semibold text-ink hover:opacity-90 transition-opacity cursor-pointer"
        >
          Limpar filtros
        </button>
      </div>
    );
  }

  if (inspectedItem) {
    const photo = PHOTO_MAP[inspectedItem.photoKey];
    const isSelected = selectedIds.includes(inspectedItem.id);
    const liveUcf = getDisplayedUcf(inspectedItem);
    const surchargeFactor = includeTenPercent ? 1.1 : 1;
    const liveAoa = Math.round(liveUcf * ucfValueAoa * surchargeFactor);
    const recidivistMinUcf = inspectedItem.minUcf * 2;
    const recidivistMaxUcf = inspectedItem.maxUcf * 2;

    return (
      <div ref={containerRef}>
        <AnimatePresence mode="wait">
          <motion.article
            key={inspectedItem.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label={`Explicação detalhada: ${inspectedItem.title}`}
            className="rounded-2xl border border-hairline bg-panel-elevated overflow-hidden flex flex-col"
          >
            {/* Top Navigation Bar */}
            <div className="px-4 py-3 border-b border-hairline bg-panel flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={closeDetail}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-gold" aria-hidden="true" />
                <span>Voltar ao Slideshow</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepDetail(-1)}
                  aria-label="Infração anterior"
                  className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 text-ink inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-[11px] font-bold text-ink-muted tabular-nums px-1.5">
                  {inspectedIndex + 1} / {infractions.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepDetail(1)}
                  aria-label="Próxima infração"
                  className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 text-ink inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSelect(inspectedItem.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ml-1 ${
                    isSelected
                      ? 'bg-gold text-slate-950 shadow-sm'
                      : 'border border-gold/60 bg-gold-soft text-gold hover:bg-gold hover:text-slate-950'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
                      <span>Na Simulação</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Adicionar à Coima</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Hero Photograph Banner */}
            <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
              {failedPhotos[inspectedItem.photoKey] ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400 bg-slate-900">
                  <ImageIcon className="w-8 h-8" aria-hidden="true" />
                  <span className="text-xs font-medium">{inspectedItem.code}</span>
                </div>
              ) : (
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 720px"
                  referrerPolicy="no-referrer"
                  onError={() => markPhotoFailed(inspectedItem.photoKey)}
                  className="object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/45 to-slate-950/15"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                  <SeverityDotLabel severity={inspectedItem.severity} onDark />
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {inspectedItem.code}
                  </span>
                </div>
                <h3 className="font-display text-lg sm:text-2xl font-extrabold text-white tracking-tight text-balance leading-snug">
                  {inspectedItem.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
                  {inspectedItem.description}
                </p>
              </div>
            </div>

            {/* Legal Figures Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 border-b border-hairline bg-panel">
              <div className="p-4 border-b sm:border-b-0 sm:border-r border-hairline">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Moldura Legal (UCF)
                </p>
                <p className="font-mono text-base font-extrabold text-ink tabular-nums mt-1">
                  {inspectedItem.minUcf} a {inspectedItem.maxUcf} UCF
                </p>
                <p className="font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
                  {formatKwanzas(inspectedItem.minUcf * ucfValueAoa)} a{' '}
                  {formatKwanzas(inspectedItem.maxUcf * ucfValueAoa)}
                </p>
              </div>

              <div className="p-4 border-b sm:border-b-0 sm:border-r border-hairline">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Valor Simulado Agora
                </p>
                <p className="font-mono text-base font-extrabold text-gold tabular-nums mt-1">
                  {formatKwanzas(liveAoa)}
                </p>
                <p className="font-mono text-[11px] text-ink-muted tabular-nums mt-0.5">
                  {liveUcf} UCF{includeTenPercent ? ' (+10% adicional)' : ''}
                  {isRecidivist ? ' · Reincidente 2×' : ''}
                </p>
              </div>

              <div className="p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Classificação Legal
                </p>
                <p className="text-sm font-bold text-ink mt-1">
                  Transgressão {SEVERITY_META[inspectedItem.severity].label}
                </p>
                <p className="text-[11px] text-ink-muted leading-snug mt-0.5">
                  {SEVERITY_META[inspectedItem.severity].legalNote}
                </p>
              </div>
            </div>

            {/* 3 Core Explanatory Sections */}
            <div className="p-4 sm:p-6 flex flex-col gap-5">
              {/* Section 1: Como é sancionada */}
              <section
                aria-labelledby="heading-how-sanctioned"
                className="rounded-2xl border border-hairline bg-panel p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-gold-soft text-gold flex items-center justify-center shrink-0">
                    <Scale className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h4
                    id="heading-how-sanctioned"
                    className="font-display text-base font-bold text-ink tracking-tight"
                  >
                    Como a multa é sancionada
                  </h4>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {inspectedItem.howSanctioned}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-xl bg-panel-elevated border border-hairline px-3.5 py-2.5">
                    <span className="font-semibold text-ink-muted block">
                      Agravação por reincidência
                    </span>
                    <span className="font-mono font-bold text-ink tabular-nums">
                      {recidivistMinUcf} a {recidivistMaxUcf} UCF (dobro dos limites)
                    </span>
                  </div>
                  <div className="rounded-xl bg-panel-elevated border border-hairline px-3.5 py-2.5">
                    <span className="font-semibold text-ink-muted block">
                      Liquidação oficial
                    </span>
                    <span className="font-semibold text-ink">
                      Auto de Transgressão + Guia RUPE (15 dias úteis)
                    </span>
                  </div>
                </div>
                {inspectedItem.accessorySanction && (
                  <div className="rounded-xl border border-crimson/35 bg-crimson-soft px-3.5 py-3 flex items-start gap-2.5">
                    <AlertTriangle
                      className="w-4 h-4 text-crimson shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold text-crimson block">
                        Sanção Acessória Prevista
                      </span>
                      <span className="text-ink">
                        {inspectedItem.accessorySanction}
                      </span>
                    </div>
                  </div>
                )}
              </section>

              {/* Section 2: Porque é sancionada */}
              <section
                aria-labelledby="heading-why-sanctioned"
                className="rounded-2xl border border-hairline bg-panel p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-crimson-soft text-crimson flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h4
                    id="heading-why-sanctioned"
                    className="font-display text-base font-bold text-ink tracking-tight"
                  >
                    Porque esta infração é sancionada
                  </h4>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {inspectedItem.whySanctioned}
                </p>
              </section>

              {/* Section 3: Como evitar e medidas a tomar */}
              <section
                aria-labelledby="heading-how-avoid"
                className="rounded-2xl border border-hairline bg-panel p-4 sm:p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-emerald-soft text-emerald-accent flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h4
                    id="heading-how-avoid"
                    className="font-display text-base font-bold text-ink tracking-tight"
                  >
                    Como evitar e medidas a tomar
                  </h4>
                </div>
                <ol className="flex flex-col gap-2.5">
                  {inspectedItem.preventionMeasures.map((measure, index) => (
                    <li
                      key={measure}
                      className="rounded-xl bg-panel-elevated border border-hairline px-3.5 py-3 flex items-start gap-3"
                    >
                      <span className="font-mono text-xs font-extrabold text-emerald-accent tabular-nums shrink-0 mt-0.5">
                        0{index + 1}
                      </span>
                      <span className="text-sm text-ink leading-relaxed">
                        {measure}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    );
  }

  const activeItem = activeSlideItems[0] ?? null;
  const activePhoto = activeItem ? PHOTO_MAP[activeItem.photoKey] : null;
  const activeIsSelected = activeItem
    ? selectedIds.includes(activeItem.id)
    : false;
  const activeLiveUcf = activeItem ? getDisplayedUcf(activeItem) : 0;
  const activeLiveAoa = activeLiveUcf * ucfValueAoa;

  const nextSlideItems =
    totalSlides > 1 ? slides[(safeSlideIndex + 1) % totalSlides] ?? [] : [];
  const nextSlidePreview = nextSlideItems[0]?.title ?? '';

  return (
    <div ref={containerRef} className="flex flex-col gap-3.5">
      {/* Single-Slide Showcase Stage with Touch Swipe */}
      <div
        className="relative overflow-hidden rounded-2xl"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const deltaX = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(deltaX) < 48) return;
          if (deltaX < 0) {
            goNext();
          } else {
            goPrev();
          }
        }}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {activeItem && activePhoto && (
            <motion.article
              key={activeItem.id}
              custom={direction}
              variants={SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors duration-150 ${
                activeIsSelected
                  ? 'border-gold bg-gold-soft ring-1 ring-inset ring-gold/45'
                  : 'border-hairline bg-panel-elevated hover:border-gold/55'
              }`}
            >
              {/* Clickable Photo + Body opens Detailed Photographic View */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => openDetail(activeItem.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDetail(activeItem.id);
                  }
                }}
                className="group text-left flex flex-col flex-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden">
                  {failedPhotos[activeItem.photoKey] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
                      <ImageIcon className="w-7 h-7" aria-hidden="true" />
                      <span className="text-xs font-mono">
                        {activeItem.code}
                      </span>
                    </div>
                  ) : (
                    <Image
                      src={activePhoto.src}
                      alt={activePhoto.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 720px"
                      referrerPolicy="no-referrer"
                      onError={() => markPhotoFailed(activeItem.photoKey)}
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/20"
                  />

                  {/* Top Legal Article Stamp */}
                  <div className="absolute inset-x-0 top-0 p-3.5 sm:p-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-amber-300 tracking-wide drop-shadow">
                      {activeItem.code}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums drop-shadow">
                      {activeItem.minUcf}–{activeItem.maxUcf} UCF
                    </span>
                  </div>

                  {/* Bottom Severity + Live Kwanzas Scrim */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2">
                    <SeverityDotLabel severity={activeItem.severity} onDark />
                    <span className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums tracking-tight drop-shadow">
                      {formatKwanzas(activeLiveAoa)}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-display text-base sm:text-lg font-bold text-ink leading-snug text-balance group-hover:text-gold transition-colors">
                    {activeItem.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {activeItem.description}
                  </p>
                </div>
              </div>

              {/* Unified Card Action Footer */}
              <div className="px-4 sm:px-5 py-3 border-t border-hairline bg-panel/80 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openDetail(activeItem.id)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline cursor-pointer"
                >
                  <span>Ver explicação completa & fotos</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSelect(activeItem.id)}
                  aria-pressed={activeIsSelected}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    activeIsSelected
                      ? 'bg-gold text-slate-950 shadow-sm'
                      : 'border border-hairline bg-panel-elevated hover:border-gold/60 text-ink'
                  }`}
                >
                  {activeIsSelected ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 stroke-[2.75]"
                        aria-hidden="true"
                      />
                      <span>Incluída · {activeLiveUcf} UCF</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Simular · {activeLiveUcf} UCF</span>
                    </>
                  )}
                </button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>

      {/* Modern Segmented Timeline & Next-Slide Preview Strip */}
      {totalSlides > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-1 pt-0.5">
          <div
            role="tablist"
            aria-label="Navegação por slides das infrações"
            className="flex flex-wrap items-center gap-1"
          >
            {slides.map((group, index) => {
              const active = index === safeSlideIndex;
              const hasSelected = group.some((item) =>
                selectedIds.includes(item.id)
              );
              return (
                <button
                  key={group.map((i) => i.id).join('-')}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Ir para slide ${index + 1}`}
                  onClick={() => goToSlide(index)}
                  className="group min-h-[36px] px-0.5 flex items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-md"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-200 ${
                      active
                        ? 'w-7 bg-gold'
                        : hasSelected
                          ? 'w-3 bg-gold/55 group-hover:bg-gold/80'
                          : 'w-3 bg-hairline group-hover:bg-ink-subtle'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {nextSlidePreview && (
            <button
              type="button"
              onClick={goNext}
              className="text-left sm:text-right text-[11px] text-ink-muted hover:text-gold transition-colors inline-flex items-center gap-1.5 min-w-0 cursor-pointer"
            >
              <span className="font-semibold shrink-0">A seguir:</span>
              <span className="truncate max-w-[260px] font-medium text-ink">
                {nextSlidePreview}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
