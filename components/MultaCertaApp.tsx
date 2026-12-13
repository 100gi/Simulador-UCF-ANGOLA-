'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  Menu,
  Moon,
  Scale,
  Shield,
  Sun,
} from 'lucide-react';
import heroRoadImg from '@/src/assets/images/hero_luanda_road_1797031434849.jpg';
import {
  MANDATORY_DOCUMENTS,
  calculateRupeDeadline,
  formatKwanzas,
} from '@/lib/traffic-data';
import {
  useChecklistStore,
  useInfractionDateStore,
  useSimulatedAoaStore,
  useThemeStore,
  useUcfRateStore,
} from '@/lib/local-store';
import SimuladorUcfView, {
  type CalculatorMode,
  type CatalogScope,
} from '@/components/SimuladorUcfView';
import DocumentosRupeView from '@/components/DocumentosRupeView';
import DireitosViaView from '@/components/DireitosViaView';
import {
  NavigationDrawer,
  type DrawerActionId,
  type SidebarThemeId,
} from '@/components/NavigationDrawer';
import { AboutLegalPage, UcfConfigPage } from '@/components/ThemePages';
import Regra48HorasBlogPage from '@/components/Regra48HorasBlogPage';
import DrivingExamView from '@/components/DrivingExamView';

export type WorkspaceTab = 'documentos' | 'simulador' | 'direitos' | 'exame';
export type SinglePageId = SidebarThemeId | 'blog_48h';

const WORKSPACE_TABS: {
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  icon: typeof ClipboardCheck;
}[] = [
  {
    id: 'documentos',
    label: 'Documentos & RUPE',
    shortLabel: 'RUPE & Docs',
    icon: ClipboardCheck,
  },
  {
    id: 'simulador',
    label: 'Simulador UCF',
    shortLabel: 'Simulador',
    icon: Calculator,
  },
  {
    id: 'direitos',
    label: 'Direitos na Via',
    shortLabel: 'Direitos',
    icon: Scale,
  },
  {
    id: 'exame',
    label: 'Teste de Condução',
    shortLabel: 'Teste',
    icon: GraduationCap,
  },
];

const SINGLE_PAGE_META: Record<
  SinglePageId,
  { kicker: string; title: string; subtitle: string }
> = {
  conversor: {
    kicker: 'Conversor Rápido · UCF ↔ Kwanzas',
    title: 'Conversor Rápido de UCF',
    subtitle:
      'Converta diretamente qualquer valor em UCF para Kwanzas com teclado tátil, deslizador e adicional opcional de 10%.',
  },
  multas: {
    kicker: 'Código de Estrada · Decreto-Lei n.º 5/08',
    title: 'Multas de Trânsito',
    subtitle:
      'Selecione infrações leves, graves ou muito graves para calcular a coima em UCF, Kwanzas e sanções acessórias.',
  },
  notariado: {
    kicker: 'Conservatórias e Cartórios · Tabela Oficial',
    title: 'Registos e Notariado',
    subtitle:
      'Calcule emolumentos e taxas de atos notariais, registo automóvel, civil, predial e comercial em UCF.',
  },
  config_ucf: {
    kicker: 'Parâmetro Global da Aplicação',
    title: 'Configurar Valor da UCF',
    subtitle:
      'Altere o valor unitário de referência da UCF em Kwanzas (padrão 88,00 Kz) aplicado em todo o simulador.',
  },
  sobre: {
    kicker: 'Enquadramento Jurídico em Angola',
    title: 'Sobre & Base Legal da UCF',
    subtitle:
      'Explicação de como funciona a Unidade de Correcção Fiscal (Lei n.º 12/96), regras de coimas e aviso legal.',
  },
  blog_48h: {
    kicker: 'Blog Jurídico Rodoviário · Art. 83.º CE',
    title: 'Regras de Trânsito: Prazo das 48 Horas',
    subtitle:
      'Guia completo sobre apresentação posterior de documentos válidos em postos da DTSER/PN e proteção contra agravamento de coimas.',
  },
};

export default function MultaCertaApp() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('simulador');
  const [activeSinglePage, setActiveSinglePage] =
    useState<SinglePageId | null>(null);
  const [calcMode, setCalcMode] = useState<CalculatorMode>('catalog');
  const [catalogScope, setCatalogScope] = useState<CatalogScope>('multas');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [spinBorder, setSpinBorder] = useState<boolean>(false);

  const { map: checklistMap } = useChecklistStore();
  const { dateIso } = useInfractionDateStore();
  const { amount: simulatedAoa } = useSimulatedAoaStore();
  const { rate: ucfRate, saveRate: saveUcfRate } = useUcfRateStore();
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setSpinBorder(!media.matches);
    syncMotion();
    media.addEventListener('change', syncMotion);
    return () => media.removeEventListener('change', syncMotion);
  }, []);

  const checkedCount = useMemo(
    () =>
      MANDATORY_DOCUMENTS.filter((doc) => Boolean(checklistMap[doc.id])).length,
    [checklistMap]
  );

  const readinessPct = Math.round(
    (checkedCount / MANDATORY_DOCUMENTS.length) * 100
  );

  const deadline = useMemo(() => calculateRupeDeadline(dateIso), [dateIso]);

  function scrollPageTop() {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function switchTab(nextTab: WorkspaceTab) {
    setActiveSinglePage(null);
    setActiveTab(nextTab);
  }

  function openSinglePage(page: SinglePageId) {
    setActiveSinglePage(page);
    if (page === 'conversor') {
      setCalcMode('manual');
    } else if (page === 'multas') {
      setCalcMode('catalog');
      setCatalogScope('multas');
    } else if (page === 'notariado') {
      setCalcMode('catalog');
      setCatalogScope('notariado');
    }
    scrollPageTop();
  }

  function handleDrawerAction(action: DrawerActionId) {
    if (
      action === 'conversor' ||
      action === 'multas' ||
      action === 'notariado' ||
      action === 'config_ucf' ||
      action === 'sobre' ||
      action === 'blog_48h'
    ) {
      openSinglePage(action);
      return;
    }

    if (action === 'painel') {
      switchTab('simulador');
      scrollPageTop();
    } else if (action === 'documentos') {
      switchTab('documentos');
      scrollPageTop();
    } else if (action === 'direitos') {
      switchTab('direitos');
      scrollPageTop();
    } else if (action === 'exame') {
      switchTab('exame');
      scrollPageTop();
    }
  }

  const activeHighlight: DrawerActionId = activeSinglePage
    ? activeSinglePage
    : activeTab === 'documentos'
      ? 'documentos'
      : activeTab === 'direitos'
        ? 'direitos'
        : activeTab === 'exame'
          ? 'exame'
          : 'painel';

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink relative overflow-x-clip">
      {/* Subtle Ambient Radial Mesh Glow (Dark & Light tuned) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(245,158,11,0.14),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(245,158,11,0.16),transparent_70%)]"
      />

      {/* Sticky Single-Row Top Bar (56px height) with Top-Left Hamburger Button */}
      <header className="sticky top-0 z-30 h-14 bg-panel/85 backdrop-blur-xl border-b border-hairline">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Zone 1: Hamburger Button + Brand Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={drawerOpen}
              className="min-h-[42px] min-w-[42px] rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 hover:text-gold text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => switchTab('simulador')}
              className="flex items-center gap-2.5 text-ink whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-lg py-1 min-w-0"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                <Shield className="w-4 h-4 stroke-[2.4]" aria-hidden="true" />
              </span>
              <span className="flex flex-col text-left leading-none min-w-0">
                <span className="font-display text-sm sm:text-base font-extrabold tracking-tight truncate">
                  <span className="sm:hidden">Simulador UCF</span>
                  <span className="hidden sm:inline">Simulador UCF Angola</span>
                </span>
                <span className="text-[10px] font-semibold text-ink-muted hidden sm:block mt-0.5">
                  MultaCerta AO
                </span>
              </span>
            </button>
          </div>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6"
          >
            {WORKSPACE_TABS.map((tab) => {
              const isActive = !activeSinglePage && activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`relative py-4 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-underline"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-gold rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                switchTab(
                  activeTab === 'simulador' && !activeSinglePage
                    ? 'documentos'
                    : 'simulador'
                )
              }
              className="min-h-[38px] px-3.5 sm:px-4 py-1.5 rounded-xl bg-gold hover:opacity-90 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 transition-opacity cursor-pointer shadow-sm"
            >
              {activeTab === 'simulador' && !activeSinglePage
                ? 'Ver Prazos RUPE'
                : 'Painel Principal'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-6 sm:gap-7">
        <AnimatePresence mode="wait" initial={false}>
          {activeSinglePage ? (
            <motion.div
              key={`single-${activeSinglePage}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5 sm:gap-6"
            >
              {/* Dedicated Single-Page Header Card */}
              <section
                aria-label="Cabeçalho da página"
                className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => switchTab('simulador')}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Voltar ao Painel</span>
                  </button>

                  <div className="flex items-center gap-2.5">
                    {activeSinglePage !== 'config_ucf' && (
                      <button
                        type="button"
                        onClick={() => openSinglePage('config_ucf')}
                        className="min-h-[36px] px-3 py-1 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 font-mono text-xs font-bold text-gold tabular-nums transition-colors cursor-pointer"
                      >
                        1 UCF = {ucfRate} Kz
                      </button>
                    )}

                    <div
                      role="group"
                      aria-label="Modo de aparência"
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-panel-elevated border border-hairline"
                    >
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        aria-pressed={theme === 'dark'}
                        aria-label="Tema escuro"
                        className={`min-h-[30px] px-2 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          theme === 'dark'
                            ? 'bg-gold text-slate-950'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        aria-pressed={theme === 'light'}
                        aria-label="Tema claro"
                        className={`min-h-[30px] px-2 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          theme === 'light'
                            ? 'bg-gold text-slate-950'
                            : 'text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 max-w-3xl">
                  <span className="text-xs font-bold text-gold tracking-wide">
                    {SINGLE_PAGE_META[activeSinglePage].kicker}
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink tracking-tight text-balance">
                    {SINGLE_PAGE_META[activeSinglePage].title}
                  </h1>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {SINGLE_PAGE_META[activeSinglePage].subtitle}
                  </p>
                </div>
              </section>

              {/* Single-Page Active Content */}
              {activeSinglePage === 'conversor' && (
                <SimuladorUcfView
                  lockedView="manual"
                  onNavigateToRupe={() => switchTab('documentos')}
                  onOpenUcfConfig={() => openSinglePage('config_ucf')}
                />
              )}

              {activeSinglePage === 'multas' && (
                <SimuladorUcfView
                  lockedView="multas"
                  onNavigateToRupe={() => switchTab('documentos')}
                  onOpenUcfConfig={() => openSinglePage('config_ucf')}
                />
              )}

              {activeSinglePage === 'notariado' && (
                <SimuladorUcfView
                  lockedView="notariado"
                  onNavigateToRupe={() => switchTab('documentos')}
                  onOpenUcfConfig={() => openSinglePage('config_ucf')}
                />
              )}

              {activeSinglePage === 'config_ucf' && (
                <UcfConfigPage
                  key={`${ucfRate}-config`}
                  currentRate={ucfRate}
                  onSaveRate={saveUcfRate}
                  onNavigateToTheme={(t) => openSinglePage(t)}
                />
              )}

              {activeSinglePage === 'sobre' && (
                <AboutLegalPage
                  currentRate={ucfRate}
                  onNavigateToTheme={(t) => openSinglePage(t)}
                />
              )}

              {activeSinglePage === 'blog_48h' && (
                <Regra48HorasBlogPage
                  onOpenDocuments={() => switchTab('documentos')}
                  onOpenSimulator={() => openSinglePage('multas')}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="overview-dashboard"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6 sm:gap-7"
            >
              {/* Asymmetric Bento Hero Grid */}
              <section
                aria-label="Visão geral e navegação"
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
              >
                {/* Main Hero Canvas (8 cols) */}
                <div className="lg:col-span-8 relative overflow-hidden rounded-3xl bg-[#090F1D] text-white border border-white/10 shadow-lg flex flex-col justify-between min-h-[250px] sm:min-h-[280px]">
                  {!heroImgFailed ? (
                    <div className="absolute inset-0 pointer-events-none">
                      <Image
                        src={heroRoadImg}
                        alt="Avenida Marginal de Luanda ao entardecer"
                        fill
                        sizes="(max-width: 1024px) 100vw, 860px"
                        priority
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="object-cover object-center opacity-50 scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-[#060911] via-[#060911]/85 to-[#060911]/35" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060911] via-transparent to-[#060911]/45" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#070B14] via-[#111C33] to-[#1A2540] pointer-events-none" />
                  )}

                  <div className="relative z-10 p-5 sm:p-7 flex flex-col justify-between gap-6 h-full">
                    {/* Top Row: Editorial Kicker + Theme Mode Switch */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-amber-400 tracking-wide">
                        Código de Estrada &amp; Registos · República de Angola
                      </span>

                      <div
                        role="group"
                        aria-label="Modo de aparência"
                        className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/15"
                      >
                        <button
                          type="button"
                          onClick={() => setTheme('dark')}
                          aria-pressed={theme === 'dark'}
                          className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            theme === 'dark'
                              ? 'bg-white text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Escuro</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTheme('light')}
                          aria-pressed={theme === 'light'}
                          className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            theme === 'light'
                              ? 'bg-white text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Claro</span>
                        </button>
                      </div>
                    </div>

                    {/* Headline & Lead */}
                    <div className="flex flex-col gap-2 max-w-2xl">
                      <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight text-balance leading-[1.12]">
                        {activeTab === 'documentos' &&
                          'Controlo total de documentos e prazos RUPE.'}
                        {activeTab === 'simulador' &&
                          'Cálculo exato em UCF e Kwanzas.'}
                        {activeTab === 'direitos' &&
                          'Os seus direitos em qualquer Operação Stop.'}
                        {activeTab === 'exame' &&
                          'Teste oficial de condução com 50 perguntas inéditas.'}
                      </h1>
                      <p className="text-sm text-slate-300 text-pretty leading-relaxed max-w-xl">
                        {activeTab === 'documentos' &&
                          'Verifique a sua pasta de bordo do Art. 83.º, acompanhe o radar dos 15 dias úteis e gere a guia de pagamento RUPE.'}
                        {activeTab === 'simulador' &&
                          'Calcule multas do Código de Estrada, emolumentos de Registos e Notariado ou converta diretamente UCF ↔ Kwanzas.'}
                        {activeTab === 'direitos' &&
                          'Procedimentos legais, regra das 48 horas, contestação de autos e contactos de emergência rodoviária.'}
                        {activeTab === 'exame' &&
                          'Banco com mais de 324.000 perguntas ilustradas do Código de Estrada. Cada exame sorteia 50 questões sem repetições.'}
                      </p>
                    </div>

                    {/* Sliding Spring Segmented Dock */}
                    <div
                      role="tablist"
                      aria-label="Módulos MultaCerta AO"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 max-w-3xl"
                    >
                      {WORKSPACE_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => switchTab(tab.id)}
                            className={`relative min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
                              isActive
                                ? 'text-slate-950 font-bold'
                                : 'text-slate-200 hover:text-white'
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="hero-tab-pill"
                                transition={{
                                  type: 'spring',
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-xl bg-amber-400 shadow-sm"
                              />
                            )}
                            <Icon
                              className="relative z-10 w-4 h-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="relative z-10 hidden sm:inline truncate">
                              {tab.label}
                            </span>
                            <span className="relative z-10 sm:hidden truncate">
                              {tab.shortLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Live Synchronized Bento KPI Panel (4 cols) */}
                <aside
                  aria-label="Resumo em tempo real"
                  className="lg:col-span-4 rounded-3xl bg-panel border border-hairline p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-muted tracking-wide">
                      Estado da Viatura &amp; Auto
                    </span>
                    <button
                      type="button"
                      onClick={() => openSinglePage('config_ucf')}
                      className="font-mono text-xs font-bold text-gold hover:underline tabular-nums cursor-pointer"
                      title="Alterar valor base da UCF"
                    >
                      1 UCF = {ucfRate} Kz
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {/* KPI 1: Checklist Readiness */}
                    <button
                      type="button"
                      onClick={() => switchTab('documentos')}
                      className="w-full text-left p-3.5 rounded-2xl bg-panel-elevated border border-hairline hover:border-gold/40 transition-colors flex flex-col gap-2 cursor-pointer"
                    >
                      <span className="flex items-center justify-between gap-2 w-full">
                        <span className="text-xs font-semibold text-ink-muted">
                          Pasta de Bordo (Art. 83.º)
                        </span>
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            checkedCount === MANDATORY_DOCUMENTS.length
                              ? 'text-emerald-accent'
                              : 'text-gold'
                          }`}
                        >
                          {checkedCount}/{MANDATORY_DOCUMENTS.length} (
                          {readinessPct}%)
                        </span>
                      </span>
                      <span className="block h-1.5 w-full rounded-full bg-panel-muted overflow-hidden">
                        <span
                          className={`block h-full rounded-full transition-all duration-300 ${
                            checkedCount === MANDATORY_DOCUMENTS.length
                              ? 'bg-emerald-accent'
                              : 'bg-gold'
                          }`}
                          style={{ width: `${readinessPct}%` }}
                        />
                      </span>
                    </button>

                    {/* KPI 2: RUPE Deadline */}
                    <button
                      type="button"
                      onClick={() => switchTab('documentos')}
                      className="w-full text-left p-3.5 rounded-2xl bg-panel-elevated border border-hairline hover:border-gold/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <CalendarClock
                          className="w-4 h-4 text-gold shrink-0"
                          aria-hidden="true"
                        />
                        <span className="flex flex-col min-w-0">
                          <span className="text-xs font-semibold text-ink-muted">
                            Limite Voluntário (15d)
                          </span>
                          <span className="font-mono text-sm font-bold text-ink tabular-nums">
                            {deadline.deadlineFormatted}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                          deadline.status === 'expired'
                            ? 'text-crimson'
                            : deadline.status === 'last_day'
                              ? 'text-gold'
                              : 'text-emerald-accent'
                        }`}
                      >
                        {deadline.valid
                          ? deadline.status === 'expired'
                            ? 'Expirado'
                            : deadline.status === 'last_day'
                              ? 'Hoje'
                              : `${deadline.remainingBusinessDays}d úteis`
                          : '--'}
                      </span>
                    </button>

                    {/* KPI 3: Last Simulated Fine with Rotating Border Light */}
                    <button
                      type="button"
                      onClick={() => switchTab('simulador')}
                      className="group relative w-full text-left p-[2.5px] rounded-2xl overflow-hidden cursor-pointer bg-amber-500/20 shadow-[0_12px_34px_-10px_rgba(245,158,11,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <motion.span
                          initial={false}
                          animate={{ rotate: spinBorder ? 360 : 0 }}
                          transition={
                            spinBorder
                              ? { repeat: Infinity, duration: 2.6, ease: 'linear' }
                              : { duration: 0 }
                          }
                          className="w-[175%] aspect-square shrink-0 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_25deg,#D97706_65deg,#FBBF24_105deg,#FEF3C7_125deg,transparent_155deg,transparent_205deg,#D97706_245deg,#FBBF24_285deg,#FEF3C7_305deg,transparent_335deg,transparent_360deg)]"
                        />
                      </span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-amber-400/30"
                      />
                      <span className="relative z-10 w-full rounded-[13.5px] px-4 py-3.5 bg-gradient-to-br from-[#0F172A] via-[#111B33] to-[#080D1A] text-white flex items-center justify-between gap-3 overflow-hidden">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full bg-amber-400/15 blur-2xl"
                        />
                        <span className="relative z-10 flex flex-col">
                          <span className="text-[11px] font-semibold text-amber-300/90 tracking-wide">
                            Coima Simulada Atual
                          </span>
                          <span className="font-mono text-xl font-extrabold text-white tabular-nums tracking-tight mt-0.5">
                            {formatKwanzas(simulatedAoa)}
                          </span>
                        </span>
                        <span className="relative z-10 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-400/30 text-xs font-bold text-amber-300 group-hover:bg-amber-400 group-hover:text-slate-950 transition-colors shrink-0">
                          <span>Ajustar</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </span>
                      </span>
                    </button>
                  </div>
                </aside>
              </section>

              {/* Active Workspace View */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeTab === 'documentos' && (
                    <DocumentosRupeView
                      onOpenRule48Blog={() => openSinglePage('blog_48h')}
                    />
                  )}
                  {activeTab === 'simulador' && (
                    <SimuladorUcfView
                      onNavigateToRupe={() => switchTab('documentos')}
                      mode={calcMode}
                      onModeChange={setCalcMode}
                      catalogScope={catalogScope}
                      onCatalogScopeChange={setCatalogScope}
                      onOpenUcfConfig={() => openSinglePage('config_ucf')}
                    />
                  )}
                  {activeTab === 'direitos' && (
                    <DireitosViaView
                      onOpenRule48Blog={() => openSinglePage('blog_48h')}
                    />
                  )}
                  {activeTab === 'exame' && <DrivingExamView />}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-hairline bg-panel mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-muted">
          <span>
            Simulador UCF Angola · MultaCerta AO · Ferramenta cívica informativa
          </span>
          <button
            type="button"
            onClick={() => openSinglePage('sobre')}
            className="text-gold hover:underline font-semibold cursor-pointer"
          >
            Base Legal (Lei n.º 12/96 &amp; Decreto-Lei n.º 5/08)
          </button>
        </div>
      </footer>

      {/* Navigation Sliding Drawer */}
      <NavigationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSelectAction={handleDrawerAction}
        ucfRate={ucfRate}
        activeHighlight={activeHighlight}
      />
    </div>
  );
}
