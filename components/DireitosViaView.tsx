'use client';

import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileWarning,
  HelpCircle,
  PhoneCall,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const STOP_RIGHTS = [
  {
    step: '01',
    title: 'Identificação e postura segura',
    detail:
      'Imobilize a viatura em local seguro, ligue os quatro piscas em período noturno e aguarde a abordagem do agente devidamente fardado e identificado.',
    icon: ShieldCheck,
  },
  {
    step: '02',
    title: 'Proibição de pagamento em dinheiro na via',
    detail:
      'Nenhuma coima é cobrada em numerário na estrada. Exija sempre a lavratura do Auto de Transgressão e a emissão da guia oficial RUPE.',
    icon: Banknote,
  },
  {
    step: '03',
    title: 'Prazo de 48 horas para documentos em falta',
    detail:
      'Se os seus documentos estiverem válidos mas esquecidos em casa, dispõe de até 48 horas para apresentá-los no posto da DTSER/PN indicado no auto.',
    icon: Clock,
  },
  {
    step: '04',
    title: 'Direito a cópia do auto e contestação',
    detail:
      'Tem direito a receber o duplicado do Auto de Transgressão com o artigo infringido e pode apresentar contestação escrita em até 15 dias úteis.',
    icon: Scale,
  },
];

const QUICK_VERDICTS = [
  {
    id: 'cash',
    question: 'O agente pode receber o valor da multa em dinheiro vivo na estrada?',
    allowed: false,
    answer:
      'Não. Todo o pagamento de coimas em Angola é liquidado exclusivamente via Referência Única de Pagamento ao Estado (RUPE).',
  },
  {
    id: 'seatbelt',
    question: 'A viatura pode ser apreendida apenas por falta de cinto de segurança?',
    allowed: false,
    answer:
      'Não. A falta de cinto gera coima pecuniária (Art. 80.º CE), mas não constitui fundamento legal para apreensão do veículo.',
  },
  {
    id: 'doc48',
    question: 'Posso apresentar a Carta ou Seguro válido no dia seguinte se esqueci em casa?',
    allowed: true,
    answer:
      'Sim. A lei concede até 48 horas para apresentação no posto policial indicado, evitando o agravamento por falta de documento.',
  },
];

const EMERGENCY_LINES = [
  {
    id: 'pn',
    number: '113',
    org: 'Polícia Nacional de Angola',
    note: 'Emergência policial e denúncias na via pública',
  },
  {
    id: 'bombeiros',
    number: '115',
    org: 'Serviço de Proteção Civil e Bombeiros',
    note: 'Acidentes com encarceramento ou incêndio',
  },
  {
    id: 'inema',
    number: '112',
    org: 'INEMA — Emergência Médica',
    note: 'Assistência a sinistrados e ambulância',
  },
];

interface DireitosViaViewProps {
  onOpenRule48Blog?: () => void;
}

export default function DireitosViaView({
  onOpenRule48Blog,
}: DireitosViaViewProps = {}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeVerdictId, setActiveVerdictId] = useState<string>('cash');

  function copyEmergencyNumber(id: string, number: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(number).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  }

  const activeVerdict =
    QUICK_VERDICTS.find((v) => v.id === activeVerdictId) ?? QUICK_VERDICTS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 7 Cols: Conduct Rights + Interactive "Pode ou Não Pode?" */}
      <section
        aria-label="Direitos e deveres numa Operação Stop"
        className="lg:col-span-7 flex flex-col gap-5"
      >
        <div className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col gap-5">
          <header className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-gold">
              Guia Prático de Conformidade
            </span>
            <h2 className="font-display text-xl font-bold text-ink tracking-tight text-balance">
              Os seus direitos numa Operação Stop
            </h2>
            <p className="text-sm text-ink-muted text-pretty">
              Conheça os procedimentos previstos no Código de Estrada e nas normas da DTSER durante a fiscalização rodoviária.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {STOP_RIGHTS.map((item) => {
              const Icon = item.icon;
              const isRule48 = item.step === '03' && Boolean(onOpenRule48Blog);
              if (isRule48) {
                return (
                  <div
                    key={item.step}
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenRule48Blog?.()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenRule48Blog?.();
                      }
                    }}
                    className="group text-left p-4 rounded-2xl border border-hairline bg-panel-elevated hover:border-gold/60 transition-colors flex flex-col gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-xl bg-gold-soft text-gold flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-bold text-ink-muted tabular-nums">
                        Passo {item.step}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-ink group-hover:text-gold transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      {item.detail}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-gold mt-auto pt-1">
                      <span>Ler guia completo 48h</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                );
              }
              return (
                <article
                  key={item.step}
                  className="p-4 rounded-2xl border border-hairline bg-panel-elevated flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-xl bg-gold-soft text-gold flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-bold text-ink-muted tabular-nums">
                      Passo {item.step}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-ink leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Interactive "Pode ou Não Pode?" Legal Verifier */}
        <article className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col gap-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-gold shrink-0" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-ink">
              Dúvidas Frequentes: Pode ou Não Pode?
            </h3>
          </div>

          <div className="flex flex-col gap-2">
            {QUICK_VERDICTS.map((item) => {
              const isSelected = activeVerdictId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveVerdictId(item.id)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-gold bg-gold-soft text-ink font-semibold'
                      : 'border-hairline bg-panel-elevated text-ink-muted hover:text-ink'
                  }`}
                >
                  <span className="text-xs sm:text-sm leading-snug">
                    {item.question}
                  </span>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      item.allowed ? 'text-emerald-accent' : 'text-crimson'
                    }`}
                  >
                    {item.allowed ? 'Permitido' : 'Proibido'}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              activeVerdict.allowed
                ? 'border-emerald-accent/30 bg-emerald-soft'
                : 'border-crimson/30 bg-crimson-soft'
            }`}
          >
            {activeVerdict.allowed ? (
              <CheckCircle2
                className="w-5 h-5 text-emerald-accent shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ) : (
              <XCircle
                className="w-5 h-5 text-crimson shrink-0 mt-0.5"
                aria-hidden="true"
              />
            )}
            <div className="flex flex-col gap-1.5">
              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {activeVerdict.answer}
              </p>
              {activeVerdict.id === 'doc48' && onOpenRule48Blog && (
                <button
                  type="button"
                  onClick={() => onOpenRule48Blog()}
                  className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-gold hover:underline cursor-pointer"
                >
                  <span>Abrir artigo completo: Regra das 48 Horas</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Right 5 Cols: Emergency Contacts, Retention Warning & Contesting */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        <section
          aria-label="Números de emergência em Angola"
          className="p-6 rounded-3xl bg-[#090F1E] text-white border border-white/10 flex flex-col gap-4 shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            <PhoneCall
              className="w-5 h-5 text-amber-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-bold text-white">
              Contactos de Emergência (Angola)
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Em caso de sinistro rodoviário, bloqueio grave ou necessidade de apoio imediato, utilize os terminais gratuitos.
          </p>

          <div className="flex flex-col gap-2.5">
            {EMERGENCY_LINES.map((line) => {
              const isCopied = copiedId === line.id;
              return (
                <div
                  key={line.id}
                  className="p-3.5 rounded-2xl bg-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xl font-extrabold text-amber-400 tabular-nums w-12 shrink-0">
                      {line.number}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-bold text-white truncate">
                        {line.org}
                      </span>
                      <span className="text-[11px] text-slate-300 truncate">
                        {line.note}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyEmergencyNumber(line.id, line.number)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    {isCopied ? (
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
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <div className="p-5 rounded-3xl border border-crimson/30 bg-crimson-soft flex items-start gap-3.5">
          <AlertOctagon
            className="w-5 h-5 text-crimson shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-bold text-ink">
              Quando pode a viatura ser apreendida?
            </h3>
            <p className="text-xs text-ink-muted leading-relaxed">
              A apreensão imediata aplica-se em situações previstas na lei: condução sem Carta de Condução, falta de Seguro Obrigatório válido, matrícula irregular ou condução sob efeito de álcool/psicotrópicos.
            </p>
          </div>
        </div>

        <section
          aria-label="Como contestar um auto"
          className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col gap-3"
        >
          <div className="flex items-center gap-2.5">
            <FileWarning
              className="w-5 h-5 text-gold shrink-0"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-bold text-ink">
              Como contestar uma multa injusta
            </h2>
          </div>
          <ol className="flex flex-col gap-2.5 text-xs text-ink-muted leading-relaxed">
            <li>
              <strong className="text-ink">1. Reúna provas imediatas:</strong>{' '}
              Fotografe a sinalização da via (ou ausência dela), data, hora e matrícula.
            </li>
            <li>
              <strong className="text-ink">2. Redija a exposição escrita:</strong>{' '}
              Indique o número do Auto de Transgressão e anexe cópia do BI e Carta.
            </li>
            <li>
              <strong className="text-ink">3. Protocole em 15 dias úteis:</strong>{' '}
              Entregue na unidade da DTSER emissora e guarde o protocolo carimbado.
            </li>
          </ol>
        </section>
      </aside>
    </div>
  );
}
