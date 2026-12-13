'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Car,
  Check,
  Info,
  Landmark,
  RotateCcw,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { DEFAULT_UCF_VALUE_AOA, formatKwanzas } from '@/lib/traffic-data';

interface UcfConfigPageProps {
  currentRate: number;
  onSaveRate: (nextRate: number) => void;
  onNavigateToTheme: (theme: 'conversor' | 'multas' | 'notariado') => void;
}

const PREVIEW_UCF_AMOUNTS = [15, 50, 100, 300];
const RATE_PRESETS = [88, 95, 100, 120];

export function UcfConfigPage({
  currentRate,
  onSaveRate,
  onNavigateToTheme,
}: UcfConfigPageProps) {
  const [draftRate, setDraftRate] = useState<string>(String(currentRate));
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);

  const numericDraft = useMemo(() => {
    const parsed = Number(draftRate.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return currentRate;
    return parsed;
  }, [draftRate, currentRate]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = Number(draftRate.replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0) {
      onSaveRate(parsed);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2200);
    }
  }

  function handleResetOfficial() {
    setDraftRate(String(DEFAULT_UCF_VALUE_AOA));
    onSaveRate(DEFAULT_UCF_VALUE_AOA);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2200);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Main Configuration Card */}
      <section
        aria-label="Formulário de configuração da UCF"
        className="lg:col-span-7 p-6 sm:p-7 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-6"
      >
        <div className="flex items-start gap-3.5">
          <span className="w-11 h-11 rounded-2xl bg-gold-soft border border-gold/30 text-gold flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink tracking-tight">
              Definir Valor Unitário da UCF
            </h2>
            <p className="text-sm text-ink-muted mt-1 leading-relaxed">
              O valor oficial de referência em Angola é{' '}
              <strong className="font-mono text-ink">88,00 Kz</strong>. Caso o
              Ministério das Finanças publique atualização em Diário da
              República, ajuste abaixo para recalcular toda a aplicação.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-bold text-ink-muted">
              Valor de 1 UCF (em Kwanzas - AOA)
            </span>
            <div className="relative">
              <input
                type="number"
                min={1}
                max={50000}
                step="0.01"
                value={draftRate}
                onChange={(e) => setDraftRate(e.target.value)}
                className="w-full min-h-[56px] pl-4 pr-14 py-3 rounded-2xl border border-hairline bg-panel-elevated text-ink font-mono text-2xl font-extrabold tabular-nums focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-gold">
                Kz
              </span>
            </div>
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-ink-muted">
              Valores de atalho
            </span>
            <div className="flex flex-wrap gap-2">
              {RATE_PRESETS.map((preset) => {
                const active = numericDraft === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDraftRate(String(preset))}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl border font-mono text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-gold bg-gold text-slate-950 shadow-sm'
                        : 'border-hairline bg-panel-elevated text-ink hover:border-gold/50'
                    }`}
                  >
                    {preset},00 Kz {preset === 88 ? '(Oficial)' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="min-h-[48px] flex-1 px-5 py-2.5 rounded-xl bg-gold hover:opacity-90 text-slate-950 text-sm font-bold inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-sm"
            >
              <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              <span>
                {savedFeedback
                  ? 'Valor Guardado com Sucesso'
                  : 'Guardar Valor da UCF'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetOfficial}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 text-ink text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Repor 88,00 Kz</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Column: Live Impact Preview */}
      <aside
        aria-label="Pré-visualização da taxa configurada"
        className="lg:col-span-5 flex flex-col gap-4"
      >
        <div className="p-6 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-amber-400">
                Pré-visualização em tempo real
              </p>
              <h3 className="font-display text-lg font-bold text-white">
                Impacto na Conversão
              </h3>
            </div>
            <motion.span
              key={numericDraft}
              initial={{ opacity: 0.6, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-sm font-extrabold text-amber-400 tabular-nums"
            >
              1 UCF = {numericDraft} Kz
            </motion.span>
          </div>

          <div className="flex flex-col gap-2">
            {PREVIEW_UCF_AMOUNTS.map((ucf) => {
              const previewAoa = ucf * numericDraft;
              const officialAoa = ucf * DEFAULT_UCF_VALUE_AOA;
              const diff = previewAoa - officialAoa;
              return (
                <div
                  key={ucf}
                  className="px-3.5 py-2.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between gap-3"
                >
                  <span className="font-mono text-xs font-bold text-slate-300 tabular-nums">
                    {ucf} UCF
                  </span>
                  <div className="text-right">
                    <span className="font-mono text-sm font-extrabold text-white tabular-nums block">
                      {formatKwanzas(previewAoa)}
                    </span>
                    {diff !== 0 && (
                      <span className="font-mono text-[10px] text-amber-300 tabular-nums">
                        {diff > 0 ? '+' : ''}
                        {formatKwanzas(diff)} face a 88 Kz
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigateToTheme('conversor')}
            className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Testar no Conversor Rápido</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}

interface AboutLegalPageProps {
  currentRate: number;
  onNavigateToTheme: (theme: 'conversor' | 'multas' | 'notariado') => void;
}

export function AboutLegalPage({
  currentRate,
  onNavigateToTheme,
}: AboutLegalPageProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Legal Pillars (8 cols) */}
        <section
          aria-label="Enquadramento legal da UCF em Angola"
          className="lg:col-span-8 flex flex-col gap-4"
        >
          <article className="p-6 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-gold-soft text-gold flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <span className="text-xs font-bold text-gold">
                  Lei n.º 12/96, de 24 de Maio
                </span>
                <h2 className="font-display text-lg font-extrabold text-ink">
                  O que é e como funciona a UCF em Angola
                </h2>
              </div>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              A <strong className="text-ink">Unidade de Correcção Fiscal (UCF)</strong> foi criada como indexante monetário para evitar a desvalorização de coimas, taxas e emolumentos públicos. Em vez de fixar valores estáticos em Kwanzas nas leis, o legislador define um número de UCF que é multiplicado pelo valor unitário em vigor — atualmente definido nesta aplicação em{' '}
              <strong className="font-mono text-gold tabular-nums">
                1 UCF = {currentRate} Kz
              </strong>
              .
            </p>
          </article>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <article className="p-5 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-ink">
                <Car className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                <h3 className="font-display text-base font-bold">
                  Multas de Trânsito (Decreto-Lei n.º 5/08)
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                As infrações ao Código de Estrada dividem-se em{' '}
                <strong className="text-ink">Leves, Graves e Muito Graves</strong>, com molduras mínimas e máximas em UCF. Sobre a coima base incide o adicional legal de{' '}
                <strong className="text-ink">10%</strong> destinado aos Governos Provinciais, pagável voluntariamente até{' '}
                <strong className="text-ink">15 dias úteis</strong> via{' '}
                <strong className="text-ink">RUPE</strong>.
              </p>
            </article>

            <article className="p-5 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 text-ink">
                <Landmark
                  className="w-4 h-4 text-gold shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-bold">
                  Registos e Notariado
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Os atos praticados em Cartórios Notariais e Conservatórias do Registo Automóvel, Civil, Predial e Comercial têm os seus emolumentos e taxas de expediente igualmente indexados em UCF, facilitando a conversão transparente em Kwanzas.
              </p>
            </article>
          </div>

          <article className="p-5 rounded-3xl border border-hairline bg-panel-elevated flex items-start gap-3">
            <Info className="w-5 h-5 text-gold shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-bold text-ink">
                Aviso Legal e Responsabilidade
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                O Simulador UCF Angola (MultaCerta AO) tem finalidade estritamente informativa e educativa. Não substitui a liquidação oficial nem constitui aconselhamento jurídico vinculativo. Confirme sempre o montante final na Referência Única de Pagamento ao Estado (RUPE) ou junto da DTSER, Conservatória ou Cartório competente.
              </p>
            </div>
          </article>
        </section>

        {/* Quick Launch Card (4 cols) */}
        <aside
          aria-label="Acesso rápido às ferramentas"
          className="lg:col-span-4 p-6 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] flex flex-col gap-4"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-white">
              Fórmula de Cálculo
            </h3>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 font-mono text-xs text-slate-200 flex flex-col gap-2">
            <span>Coima Base = UCF × {currentRate} Kz</span>
            <span>Adicional (opcional) = Base × 10%</span>
            <span className="pt-2 border-t border-white/10 text-amber-400 font-bold">
              Total Final = Base + Adicional
            </span>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigateToTheme('conversor')}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>Abrir Conversor Rápido</span>
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTheme('multas')}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Ver Multas de Trânsito</span>
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateToTheme('notariado')}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Landmark className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>Ver Registos e Notariado</span>
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
