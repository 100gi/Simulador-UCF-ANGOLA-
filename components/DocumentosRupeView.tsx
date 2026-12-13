'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  IdCard,
  Info,
  Landmark,
  Receipt,
  ShieldCheck,
  Smartphone,
  Wrench,
} from 'lucide-react';
import driverKitImg from '@/src/assets/images/driver_compliance_kit_1797031434993.jpg';
import {
  MANDATORY_DOCUMENTS,
  calculateRupeDeadline,
  formatKwanzas,
  toLocalIsoDate,
  type MandatoryDocumentItem,
} from '@/lib/traffic-data';
import {
  useChecklistStore,
  useInfractionDateStore,
  useSimulatedAoaStore,
} from '@/lib/local-store';

type PaymentChannelId = 'mcx' | 'atm' | 'balcao';

const SAMPLE_RUPE_NUMBER = '9010 0042 8193 4021 7758';

const PAYMENT_CHANNELS: {
  id: PaymentChannelId;
  label: string;
  shortStep: string;
  hint: string;
  icon: 'smartphone' | 'atm' | 'bank';
}[] = [
  {
    id: 'mcx',
    label: 'Multicaixa Express',
    shortStep: 'Pagamentos > Pagamentos ao Estado > Inserir RUPE',
    hint: 'Abra a app Multicaixa Express, toque em "Pagamentos ao Estado", introduza os 20 dígitos da RUPE e valide o montante.',
    icon: 'smartphone',
  },
  {
    id: 'atm',
    label: 'Caixa Automático (ATM)',
    shortStep: 'Pagamentos > Estado / RUPE > Confirmar Montante',
    hint: 'Num terminal Multicaixa, selecione Pagamentos > Pagamentos ao Estado / RUPE, confirme o valor em Kwanzas e guarde o talão.',
    icon: 'atm',
  },
  {
    id: 'balcao',
    label: 'Balcão Bancário',
    shortStep: 'Apresentar Nota de Liquidação RUPE ao balcão',
    hint: 'Apresente a Nota de Liquidação RUPE ao balcão de qualquer banco comercial e solicite o comprovativo carimbado.',
    icon: 'bank',
  },
];

function renderDocIcon(iconName: MandatoryDocumentItem['iconName']) {
  const cls = 'w-5 h-5 shrink-0';
  switch (iconName) {
    case 'badge':
      return <BadgeCheck className={cls} aria-hidden="true" />;
    case 'id_card':
      return <IdCard className={cls} aria-hidden="true" />;
    case 'description':
      return <FileText className={cls} aria-hidden="true" />;
    case 'verified_user':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'receipt_long':
      return <Receipt className={cls} aria-hidden="true" />;
    case 'build_circle':
      return <Wrench className={cls} aria-hidden="true" />;
  }
}

function renderChannelIcon(icon: 'smartphone' | 'atm' | 'bank') {
  const cls = 'w-4 h-4 shrink-0';
  switch (icon) {
    case 'smartphone':
      return <Smartphone className={cls} aria-hidden="true" />;
    case 'atm':
      return <CreditCard className={cls} aria-hidden="true" />;
    case 'bank':
      return <Landmark className={cls} aria-hidden="true" />;
  }
}

interface DocumentosRupeViewProps {
  onOpenRule48Blog?: () => void;
}

export default function DocumentosRupeView({
  onOpenRule48Blog,
}: DocumentosRupeViewProps = {}) {
  const { map: checkedMap, saveMap: saveChecklist } = useChecklistStore();
  const { dateIso: infractionDate, saveDate: saveInfractionDate } =
    useInfractionDateStore();
  const { amount: simulatedAoa } = useSimulatedAoaStore();

  const [activeChannel, setActiveChannel] = useState<PaymentChannelId>('mcx');
  const [docFilter, setDocFilter] = useState<'all' | 'missing'>('all');
  const [kitImgFailed, setKitImgFailed] = useState<boolean>(false);
  const [copiedRupe, setCopiedRupe] = useState<boolean>(false);

  const checkedCount = useMemo(
    () =>
      MANDATORY_DOCUMENTS.filter((doc) => Boolean(checkedMap[doc.id])).length,
    [checkedMap]
  );

  const totalDocs = MANDATORY_DOCUMENTS.length;
  const missingCount = totalDocs - checkedCount;
  const readinessPct = Math.round((checkedCount / totalDocs) * 100);
  const allChecked = checkedCount === totalDocs;

  const visibleDocuments = useMemo(() => {
    if (docFilter === 'missing') {
      return MANDATORY_DOCUMENTS.filter((doc) => !checkedMap[doc.id]);
    }
    return MANDATORY_DOCUMENTS;
  }, [docFilter, checkedMap]);

  const deadline = useMemo(
    () => calculateRupeDeadline(infractionDate),
    [infractionDate]
  );

  const elapsedBusinessDays = useMemo(() => {
    if (!deadline.valid) return 0;
    if (deadline.status === 'expired' || deadline.status === 'last_day') {
      return 15;
    }
    return Math.max(0, Math.min(15, 15 - deadline.remainingBusinessDays));
  }, [deadline]);

  const activeChannelMeta = useMemo(
    () =>
      PAYMENT_CHANNELS.find((ch) => ch.id === activeChannel) ??
      PAYMENT_CHANNELS[0],
    [activeChannel]
  );

  function toggleDocument(id: string) {
    saveChecklist({ ...checkedMap, [id]: !checkedMap[id] });
  }

  function setAllDocuments(value: boolean) {
    const next: Record<string, boolean> = {};
    for (const doc of MANDATORY_DOCUMENTS) {
      next[doc.id] = value;
    }
    saveChecklist(next);
  }

  function applyPresetDaysAgo(daysAgo: number) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    saveInfractionDate(toLocalIsoDate(d));
  }

  function copySampleRupe() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(SAMPLE_RUPE_NUMBER.replace(/\s+/g, ''))
        .catch(() => {});
    }
    setCopiedRupe(true);
    setTimeout(() => setCopiedRupe(false), 1800);
  }

  // Circular SVG Ring calculations
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (readinessPct / 100) * ringCircumference;

  return (
    <div className="flex flex-col gap-5">
      {/* Bento Row 1: Document Credential Deck + 15-Day Visual Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: Interactive Document Credential Cards */}
        <section
          aria-label="Checklist de Documentos Obrigatórios"
          className="lg:col-span-7 flex"
        >
          <article className="w-full p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-5">
              {/* Readiness Gauge Header */}
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg
                      className="w-16 h-16 -rotate-90"
                      viewBox="0 0 64 64"
                      aria-hidden="true"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        className="text-panel-muted"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r={ringRadius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className={`transition-all duration-300 ease-out ${
                          allChecked ? 'text-emerald-accent' : 'text-gold'
                        }`}
                      />
                    </svg>
                    <span className="absolute font-mono text-xs font-extrabold text-ink tabular-nums">
                      {readinessPct}%
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-ink tracking-tight text-balance">
                      Carteira Digital: Art. 83.º
                    </h2>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      <span
                        className={`font-semibold tabular-nums ${
                          allChecked ? 'text-emerald-accent' : 'text-gold'
                        }`}
                      >
                        {checkedCount} de {totalDocs} verificados
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>Obrigatórios na viatura</span>
                    </p>
                  </div>
                </div>

                {/* Filter & Batch Controls */}
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <div
                    role="group"
                    aria-label="Filtrar documentos"
                    className="flex items-center gap-1 p-1 rounded-xl bg-panel-elevated border border-hairline"
                  >
                    <button
                      type="button"
                      onClick={() => setDocFilter('all')}
                      aria-pressed={docFilter === 'all'}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        docFilter === 'all'
                          ? 'bg-panel-muted text-ink'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Todos ({totalDocs})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocFilter('missing')}
                      aria-pressed={docFilter === 'missing'}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        docFilter === 'missing'
                          ? 'bg-panel-muted text-ink'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Em falta ({missingCount})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAllDocuments(!allChecked)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/40 text-xs font-semibold text-ink transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {allChecked ? 'Limpar' : 'Marcar todos'}
                  </button>
                </div>
              </header>

              {/* 2-Column Tactile Credential Cards */}
              {visibleDocuments.length === 0 ? (
                <div className="py-10 px-4 rounded-2xl bg-emerald-soft border border-emerald-accent/25 text-center flex flex-col items-center gap-2">
                  <CheckCircle2
                    className="w-8 h-8 text-emerald-accent"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-ink">
                    Todos os 6 documentos obrigatórios estão em ordem
                  </p>
                  <p className="text-xs text-ink-muted max-w-sm">
                    A sua viatura cumpre integralmente os requisitos documentais do Código de Estrada.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDocFilter('all')}
                    className="mt-1 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-panel border border-hairline text-xs font-semibold text-ink cursor-pointer"
                  >
                    Ver todos os documentos
                  </button>
                </div>
              ) : (
                <div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  role="group"
                  aria-label="Lista de documentos obrigatórios"
                >
                  {visibleDocuments.map((doc) => {
                    const indexNum =
                      MANDATORY_DOCUMENTS.findIndex((d) => d.id === doc.id) + 1;
                    const isChecked = Boolean(checkedMap[doc.id]);
                    return (
                      <motion.button
                        key={doc.id}
                        type="button"
                        onClick={() => toggleDocument(doc.id)}
                        aria-pressed={isChecked}
                        whileTap={{ scale: 0.985 }}
                        transition={{ duration: 0.12 }}
                        className={`group p-4 rounded-2xl border text-left flex flex-col justify-between gap-3.5 min-h-[126px] transition-all duration-150 cursor-pointer ${
                          isChecked
                            ? 'border-emerald-accent/35 bg-emerald-soft hover:border-emerald-accent/60'
                            : 'border-gold/40 bg-gold-soft hover:border-gold/70'
                        }`}
                      >
                        <span className="w-full flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-emerald-accent text-white'
                                  : 'bg-panel border border-hairline text-gold'
                              }`}
                            >
                              {renderDocIcon(doc.iconName)}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-ink-muted tabular-nums">
                              Doc 0{indexNum}
                            </span>
                          </span>

                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-emerald-accent text-white'
                                : 'border-2 border-gold/50 bg-panel'
                            }`}
                          >
                            {isChecked && (
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </span>
                        </span>

                        <span className="flex flex-col gap-1">
                          <span className="text-sm font-bold text-ink leading-snug">
                            {doc.title}
                          </span>
                          <span className="text-xs text-ink-muted leading-snug">
                            {doc.note}
                          </span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {!allChecked && (
              <div className="p-3.5 rounded-2xl bg-gold-soft border border-gold/25 text-ink flex items-start gap-2.5 text-xs font-medium">
                <AlertCircle
                  className="w-4 h-4 text-gold shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Faltam <strong className="font-bold">{missingCount}</strong>{' '}
                  documento(s) por confirmar. Circular sem documentação válida
                  pode originar coima e apreensão preventiva.
                </span>
              </div>
            )}
          </article>
        </section>

        {/* Right 5 Cols: Interactive 15-Day RUPE Visual Radar */}
        <section aria-label="Verificar Prazo do Meu Auto" className="lg:col-span-5 flex">
          <article className="w-full p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-4">
              <header className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-gold-soft text-gold flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-ink tracking-tight">
                    Radar de Prazo RUPE
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Janela legal de 15 dias úteis voluntários
                  </p>
                </div>
              </header>

              <div className="flex flex-col gap-2.5">
                <label className="flex flex-col gap-1.5 w-full">
                  <span className="text-xs font-semibold text-ink-muted">
                    Data da Infração / Notificação
                  </span>
                  <input
                    id="infraction-date-input"
                    type="date"
                    value={infractionDate}
                    onChange={(e) => saveInfractionDate(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-hairline bg-panel-elevated text-ink font-mono text-sm font-bold tabular-nums focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-ink-muted mr-1">Simular data:</span>
                  {[
                    { label: 'Hoje', days: 0 },
                    { label: 'Há 5 dias', days: 5 },
                    { label: 'Há 14 dias', days: 14 },
                    { label: 'Há 25 dias', days: 25 },
                  ].map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() => applyPresetDaysAgo(preset.days)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg bg-panel-elevated border border-hairline text-ink font-medium hover:border-gold/50 transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Visual 15-Day Matrix + Readout */}
            <div className="p-5 rounded-2xl bg-panel-elevated border border-hairline flex flex-col gap-4">
              <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-ink-muted">
                    Data Limite Sugerida
                  </span>
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-ink tabular-nums tracking-tight">
                    {deadline.deadlineFormatted}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold">
                  {deadline.status === 'within' && (
                    <>
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-accent shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-emerald-accent">
                        Dentro do Prazo
                      </span>
                    </>
                  )}
                  {deadline.status === 'last_day' && (
                    <>
                      <Clock
                        className="w-4 h-4 text-gold shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-gold">Último Dia</span>
                    </>
                  )}
                  {deadline.status === 'expired' && (
                    <>
                      <AlertCircle
                        className="w-4 h-4 text-crimson shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-crimson">Prazo Expirado</span>
                    </>
                  )}
                </div>
              </div>

              {/* 15 Business Day Visual Grid */}
              <div className="flex flex-col gap-2">
                <div
                  className="grid grid-cols-5 gap-1.5"
                  aria-label="Matriz visual dos 15 dias úteis"
                >
                  {Array.from({ length: 15 }, (_, idx) => {
                    const dayNum = idx + 1;
                    const filled = dayNum <= elapsedBusinessDays;
                    const cellColor = !filled
                      ? 'bg-panel border-hairline text-ink-subtle'
                      : deadline.status === 'expired'
                        ? 'bg-crimson-soft border-crimson/50 text-crimson'
                        : deadline.status === 'last_day' ||
                            deadline.remainingBusinessDays <= 3
                          ? 'bg-gold-soft border-gold/60 text-gold'
                          : 'bg-emerald-soft border-emerald-accent/50 text-emerald-accent';
                    return (
                      <div
                        key={dayNum}
                        className={`h-8 rounded-lg border font-mono text-[11px] font-bold flex items-center justify-center tabular-nums transition-colors ${cellColor}`}
                      >
                        D{dayNum}
                      </div>
                    );
                  })}
                </div>
              </div>

              {deadline.valid && (
                <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-hairline tabular-nums">
                  {deadline.status === 'within' &&
                    `Restam ${deadline.remainingBusinessDays} dia(s) útil(eis) para pagamento voluntário sem agravamento.`}
                  {deadline.status === 'last_day' &&
                    'Hoje é o último dia útil para liquidar a coima sem custas adicionais.'}
                  {deadline.status === 'expired' &&
                    `Prazo ultrapassado há ${Math.abs(deadline.remainingBusinessDays)} dia(s) útil(eis). Dirija-se à DTSER para regularização.`}
                  {deadline.holidaysSkipped > 0 &&
                    ` Inclui salto de ${deadline.holidaysSkipped} feriado(s) nacional(is).`}
                </p>
              )}
            </div>
          </article>
        </section>
      </div>

      {/* Bento Row 2: 48-Hour Editorial Visual + Interactive RUPE Payment Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 5 Cols: 48-Hour Legal Rule Visual Card (Clickable to Blog) */}
        <section aria-label="Regra das 48 horas" className="lg:col-span-5 flex">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onOpenRule48Blog?.()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenRule48Blog?.();
              }
            }}
            className="group w-full text-left overflow-hidden rounded-3xl border border-hairline bg-panel hover:border-gold/60 transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <div className="relative w-full h-48 sm:h-52 bg-[#070B14] shrink-0 overflow-hidden">
              {!kitImgFailed ? (
                <Image
                  src={driverKitImg}
                  alt="Carteira de documentos, chave de viatura e telemóvel — clique para ler o artigo completo sobre a Regra das 48 Horas"
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  referrerPolicy="no-referrer"
                  onError={() => setKitImgFailed(true)}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <ShieldCheck className="w-10 h-10" aria-hidden="true" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-white">
                <span className="font-display text-base font-bold group-hover:text-amber-300 transition-colors">
                  Regra das 48 Horas
                </span>
                <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                  Art. 83.º CE
                </span>
              </div>
            </div>

            <div className="w-full p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <p className="text-sm text-ink-muted leading-relaxed text-pretty">
                Esqueceu um documento válido em casa durante uma fiscalização? Tem até{' '}
                <strong className="text-ink font-bold">48 horas</strong> para apresentá-lo num posto policial (DTSER/PN) e evitar o agravamento da coima.
              </p>
              <div className="flex flex-col gap-3">
                <div className="p-3.5 rounded-2xl bg-info-soft border border-info-accent/25 flex items-start gap-2.5 text-xs text-ink">
                  <Info
                    className="w-4 h-4 text-info-accent shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    O documento deve estar válido na data da fiscalização; a regra não cobre carta ou seguro caducados.
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold group-hover:underline">
                  <span>Ler guia completo no blog (Art. 83.º)</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right 7 Cols: Interactive RUPE Payment Studio & Slip Preview */}
        <section
          aria-label="Guia e pré-visualização RUPE"
          className="lg:col-span-7 flex"
        >
          <article className="w-full p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col justify-between gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-ink tracking-tight">
                  Guia de Liquidação RUPE
                </h2>
                <p className="text-xs text-ink-muted">
                  Referência Única de Pagamento ao Estado · 3 passos essenciais
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-accent tabular-nums">
                Até 15 dias úteis
              </span>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              {/* Steps & Channel Switcher (7 cols) */}
              <div className="md:col-span-7 flex flex-col gap-3">
                <div className="p-3.5 rounded-2xl bg-panel-elevated border border-hairline flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-emerald-accent text-white font-mono text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                    1
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold text-ink">
                      Solicite a Nota de Liquidação (DTSER)
                    </span>
                    <span className="text-xs text-ink-muted leading-relaxed">
                      Peça a guia RUPE de 20 dígitos na unidade policial ou Portal do Munícipe.
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-panel-elevated border border-hairline flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-gold text-slate-950 font-mono text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                      2
                    </span>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-ink">
                        Escolha o canal de pagamento
                      </span>
                      <span className="text-xs text-ink-muted">
                        Selecione um canal para ver o percurso exato.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {PAYMENT_CHANNELS.map((channel) => {
                      const active = activeChannel === channel.id;
                      return (
                        <button
                          key={channel.id}
                          type="button"
                          onClick={() => setActiveChannel(channel.id)}
                          aria-pressed={active}
                          className={`min-h-[64px] p-2 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? 'border-gold bg-gold-soft text-ink font-bold'
                              : 'border-hairline bg-panel text-ink-muted hover:text-ink'
                          }`}
                        >
                          {renderChannelIcon(channel.icon)}
                          <span className="text-[11px] leading-tight">
                            {channel.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed">
                    <strong className="text-gold font-semibold">
                      {activeChannelMeta.shortStep}:
                    </strong>{' '}
                    {activeChannelMeta.hint}
                  </p>
                </div>
              </div>

              {/* Realistic Digital RUPE Slip Preview (5 cols) */}
              <div className="md:col-span-5 p-4 rounded-2xl bg-[#090F1E] text-white border border-white/10 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                  <span className="text-[11px] font-bold text-amber-400 tracking-wide">
                    MODELO GUIA RUPE
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    20 dígitos
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div>
                    <span className="text-[11px] text-slate-400 block">
                      Referência RUPE (exemplo)
                    </span>
                    <span className="font-mono text-sm font-bold text-white tracking-wider tabular-nums">
                      {SAMPLE_RUPE_NUMBER}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        Montante simulado
                      </span>
                      <span className="font-mono text-sm font-extrabold text-amber-400 tabular-nums">
                        {formatKwanzas(simulatedAoa)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 block">
                        Limite
                      </span>
                      <span className="font-mono text-xs font-bold text-white tabular-nums">
                        {deadline.deadlineFormatted}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={copySampleRupe}
                  className="min-h-[38px] w-full px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedRupe ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>Formato copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copiar exemplo 20 dígitos</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
}
