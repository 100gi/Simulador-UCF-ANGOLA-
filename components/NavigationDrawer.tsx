'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Calculator,
  Car,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Landmark,
  LayoutGrid,
  Moon,
  Scale,
  Shield,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { useThemeStore } from '@/lib/local-store';

export type SidebarThemeId =
  | 'conversor'
  | 'multas'
  | 'notariado'
  | 'config_ucf'
  | 'sobre';

export type DrawerActionId =
  | SidebarThemeId
  | 'exame'
  | 'painel'
  | 'documentos'
  | 'direitos'
  | 'blog_48h';

interface NavigationDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectAction: (action: DrawerActionId) => void;
  ucfRate: number;
  activeHighlight: DrawerActionId;
}

export function NavigationDrawer({
  open,
  onClose,
  onSelectAction,
  ucfRate,
  activeHighlight,
}: NavigationDrawerProps) {
  const { theme, setTheme } = useThemeStore();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const primaryItems: {
    id: DrawerActionId;
    title: string;
    subtitle: string;
    icon: typeof Calculator;
  }[] = [
    {
      id: 'conversor',
      title: 'Conversor Rápido',
      subtitle: 'Calculadora direta de UCF ↔ Kwanzas',
      icon: Calculator,
    },
    {
      id: 'multas',
      title: 'Multas de Trânsito',
      subtitle: 'Lista oficial do Código de Estrada',
      icon: Car,
    },
    {
      id: 'exame',
      title: 'Teste de Condução',
      subtitle: '50 perguntas inéditas · +324 mil na base',
      icon: GraduationCap,
    },
    {
      id: 'notariado',
      title: 'Registos e Notariado',
      subtitle: 'Emolumentos e taxas em UCF',
      icon: Landmark,
    },
    {
      id: 'config_ucf',
      title: 'Configurar Valor da UCF',
      subtitle: `Base atual: ${ucfRate.toFixed(2).replace('.', ',')} Kz`,
      icon: SlidersHorizontal,
    },
    {
      id: 'sobre',
      title: 'Sobre / Base Legal',
      subtitle: 'Funcionamento da UCF em Angola',
      icon: Scale,
    },
  ];

  const secondaryItems: {
    id: DrawerActionId;
    label: string;
    icon: typeof LayoutGrid;
  }[] = [
    {
      id: 'painel',
      label: 'Painel Completo',
      icon: LayoutGrid,
    },
    {
      id: 'documentos',
      label: 'Documentos & Prazos RUPE',
      icon: ClipboardCheck,
    },
    {
      id: 'direitos',
      label: 'Direitos na Operação Stop',
      icon: Scale,
    },
    {
      id: 'blog_48h',
      label: 'Blog: Regra das 48 Horas',
      icon: BookOpen,
    },
  ];

  function handleItemClick(id: DrawerActionId) {
    onSelectAction(id);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu da aplicação"
        >
          {/* Scrim Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#04070E]/75 backdrop-blur-sm cursor-pointer"
          />

          {/* App-Style Grouped Navigation Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            className="relative z-10 w-[88vw] max-w-[356px] h-full bg-panel text-ink border-r border-hairline shadow-[0_25px_70px_-15px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-y-auto"
          >
            {/* Subtle Ambient Gold Radial Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_90%_55%_at_25%_0%,rgba(245,158,11,0.16),transparent_72%)]"
            />

            <div className="relative z-10 flex flex-col gap-4 p-4">
              {/* App Header Lockup */}
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
                    <Shield className="w-5 h-5 stroke-[2.3]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-display text-[15px] font-extrabold text-ink tracking-tight truncate">
                      Simulador UCF Angola
                    </span>
                    <span className="text-xs text-ink-muted truncate">
                      MultaCerta AO · Guia Oficial
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar menu"
                  className="min-h-[44px] min-w-[44px] rounded-2xl border border-hairline bg-panel-elevated hover:border-gold/50 hover:text-gold text-ink-muted flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Quick App Control Bar: Live UCF Rate + Theme Toggle */}
              <div className="grid grid-cols-12 gap-2">
                <button
                  type="button"
                  onClick={() => handleItemClick('config_ucf')}
                  className="col-span-7 min-h-[52px] px-3.5 py-2 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#080D1A] text-white border border-white/10 hover:border-amber-400/40 text-left flex flex-col justify-center transition-colors cursor-pointer"
                >
                  <span className="text-[11px] text-slate-400 leading-tight">
                    UCF em vigor
                  </span>
                  <span className="font-mono text-sm font-extrabold text-amber-400 tabular-nums mt-0.5">
                    1 UCF = {ucfRate} Kz
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  aria-label={
                    theme === 'dark'
                      ? 'Mudar para modo claro'
                      : 'Mudar para modo escuro'
                  }
                  className="col-span-5 min-h-[52px] px-3 py-2 rounded-2xl border border-hairline bg-panel-elevated hover:border-gold/50 text-ink flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun
                        className="w-4 h-4 text-gold shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-bold">Modo Claro</span>
                    </>
                  ) : (
                    <>
                      <Moon
                        className="w-4 h-4 text-gold shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[11px] font-bold">Modo Escuro</span>
                    </>
                  )}
                </button>
              </div>

              {/* Section 1: Grouped App Navigation List (5 Themes) */}
              <nav aria-label="Menu principal" className="flex flex-col gap-2">
                <span className="px-1 text-xs font-bold text-ink-muted">
                  Menu Principal
                </span>
                <div className="rounded-2xl border border-hairline bg-panel-elevated/85 divide-y divide-hairline overflow-hidden">
                  {primaryItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeHighlight === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleItemClick(item.id)}
                        className={`group w-full min-h-[60px] px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold ${
                          active ? 'bg-gold-soft' : 'hover:bg-panel-muted/65'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              active
                                ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 shadow-sm'
                                : 'bg-panel border border-hairline text-ink-muted group-hover:text-gold group-hover:border-gold/40'
                            }`}
                          >
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-bold text-ink leading-snug truncate">
                              {item.title}
                            </span>
                            <span className="text-xs text-ink-muted leading-snug truncate">
                              {item.subtitle}
                            </span>
                          </div>
                        </div>

                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                            active
                              ? 'text-gold translate-x-0.5'
                              : 'text-ink-subtle group-hover:text-gold group-hover:translate-x-0.5'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Section 2: Grouped App Tools List */}
              <div className="flex flex-col gap-2">
                <span className="px-1 text-xs font-bold text-ink-muted">
                  Mais Ferramentas
                </span>
                <div className="rounded-2xl border border-hairline bg-panel-elevated/85 divide-y divide-hairline overflow-hidden">
                  {secondaryItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeHighlight === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleItemClick(item.id)}
                        className={`group w-full min-h-[50px] px-3.5 py-2 text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold ${
                          active ? 'bg-gold-soft' : 'hover:bg-panel-muted/65'
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              active
                                ? 'bg-gold text-slate-950'
                                : 'bg-panel border border-hairline text-ink-muted group-hover:text-gold'
                            }`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="text-xs font-bold text-ink truncate">
                            {item.label}
                          </span>
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                            active
                              ? 'text-gold translate-x-0.5'
                              : 'text-ink-subtle group-hover:text-gold group-hover:translate-x-0.5'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Clean Civic App Footer */}
            <div className="relative z-10 px-4 py-3.5 border-t border-hairline bg-panel-elevated/60 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
              <span>Lei n.º 12/96 · DL n.º 5/08</span>
              <span className="font-semibold text-gold">Angola · RUPE</span>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
