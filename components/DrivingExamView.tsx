'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GraduationCap,
  ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  EXAM_CATEGORY_LABELS,
  EXAM_DURATION_SECONDS,
  EXAM_PASS_SCORE,
  EXAM_QUESTION_COUNT,
  TOTAL_EXAM_QUESTIONS,
  getDrivingQuestionById,
  type DrivingExamQuestion,
  type ExamCategoryId,
  type ExamPhotoKey,
  type RoadSignSpec,
} from '@/lib/driving-exam-db';
import {
  useDrivingExamStore,
  type DrivingExamMode,
} from '@/lib/local-store';

import photoRoundabout from '@/src/assets/images/exam_roundabout_priority_1797202839971.jpg';
import photoNight from '@/src/assets/images/exam_night_headlights_1797202840327.jpg';
import photoRain from '@/src/assets/images/exam_rain_braking_1797202841625.jpg';
import photoHighway from '@/src/assets/images/exam_highway_overtaking_1797202840755.jpg';
import photoParking from '@/src/assets/images/infraction_parking_urban_1797067456736.jpg';
import photoPhoneSeatbelt from '@/src/assets/images/infraction_phone_seatbelt_1797067456859.jpg';
import photoSpeed from '@/src/assets/images/infraction_speed_radar_1797067458266.jpg';
import photoRedlight from '@/src/assets/images/infraction_redlight_intersection_1797067457877.jpg';
import photoStopCheck from '@/src/assets/images/blog_traffic_stop_angola_1797036690185.jpg';
import photoDocsKit from '@/src/assets/images/driver_compliance_kit_1797031434993.jpg';
import photoRoadAccident from '@/src/assets/images/hero_luanda_road_1797031434849.jpg';

const EXAM_PHOTOS: Record<
  ExamPhotoKey,
  { src: StaticImageData; alt: string }
> = {
  roundabout: {
    src: photoRoundabout,
    alt: 'Rotunda urbana em Luanda com sinalização horizontal e veículos em circulação',
  },
  night: {
    src: photoNight,
    alt: 'Condução noturna em estrada nacional com cruzamento de faróis',
  },
  rain: {
    src: photoRain,
    alt: 'Pavimento molhado sob chuva com distância de segurança e luzes de travagem',
  },
  highway: {
    src: photoHighway,
    alt: 'Via rápida com marcações longitudinais e sinais de aviso rodoviário',
  },
  parking: {
    src: photoParking,
    alt: 'Estacionamento urbano junto a passadeira e sinalização vertical',
  },
  phone_seatbelt: {
    src: photoPhoneSeatbelt,
    alt: 'Interior automóvel com cinto de segurança e verificação do uso do telemóvel',
  },
  speed: {
    src: photoSpeed,
    alt: 'Via rodoviária com controlo de velocidade e limites máximos',
  },
  redlight: {
    src: photoRedlight,
    alt: 'Cruzamento regulado por sinalização luminosa e linha de paragem',
  },
  stop_check: {
    src: photoStopCheck,
    alt: 'Operação de fiscalização rodoviária e controlo documental em Angola',
  },
  docs_kit: {
    src: photoDocsKit,
    alt: 'Documentação obrigatória do condutor e equipamento de segurança da viatura',
  },
  road_accident: {
    src: photoRoadAccident,
    alt: 'Avenida rodoviária angolana com circulação intensa e prevenção de sinistros',
  },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatNumberSpaced(n: number): string {
  return String(Math.max(0, Math.floor(n))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ' '
  );
}

function formatTimer(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function RoadSignVisualCard({ sign }: { sign: RoadSignSpec }) {
  const renderSignGraphic = () => {
    switch (sign.shape) {
      case 'octagon_red':
        return (
          <span className="w-16 h-16 rounded-2xl bg-red-600 border-[3px] border-white shadow-lg flex items-center justify-center text-white font-display font-extrabold text-sm tracking-wider">
            {sign.symbol}
          </span>
        );
      case 'triangle_down':
        return (
          <span className="w-16 h-16 rounded-2xl bg-white border-[4px] border-red-600 shadow-lg flex items-center justify-center text-red-600 font-extrabold text-2xl">
            {sign.symbol}
          </span>
        );
      case 'triangle_red':
        return (
          <span className="w-16 h-16 rounded-2xl bg-amber-50 border-[4px] border-red-600 shadow-lg flex items-center justify-center text-slate-950 font-extrabold text-2xl">
            {sign.symbol}
          </span>
        );
      case 'circle_blue':
        return (
          <span className="w-16 h-16 rounded-full bg-blue-600 border-[3px] border-white shadow-lg flex items-center justify-center text-white font-extrabold text-2xl">
            {sign.symbol}
          </span>
        );
      case 'diamond_yellow':
        return (
          <span className="w-14 h-14 rotate-45 rounded-lg bg-amber-400 border-[3px] border-white shadow-lg flex items-center justify-center">
            <span className="-rotate-45 text-slate-950 font-mono font-extrabold text-xs">
              {sign.code}
            </span>
          </span>
        );
      default:
        return (
          <span className="w-16 h-16 rounded-full bg-white border-[5px] border-red-600 shadow-lg flex items-center justify-center text-slate-950 font-mono font-extrabold text-lg">
            {sign.symbol}
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl bg-slate-950/85 backdrop-blur-md border border-white/15 p-3 flex items-center gap-3.5 shadow-xl max-w-[290px]">
      <div className="shrink-0 flex items-center justify-center">
        {renderSignGraphic()}
      </div>
      <div className="flex flex-col min-w-0">
        <span className="font-mono text-[11px] font-bold text-amber-300 tabular-nums">
          Sinal {sign.code}
        </span>
        <span className="text-xs font-bold text-white leading-snug truncate">
          {sign.title}
        </span>
        <span className="text-[11px] text-slate-300 leading-tight">
          Código de Estrada
        </span>
      </div>
    </div>
  );
}

export default function DrivingExamView() {
  const { state, startNewExam, updateActiveExam, exitActiveExam } =
    useDrivingExamStore();
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>(
    'all'
  );
  const [selectedStartMode, setSelectedStartMode] =
    useState<DrivingExamMode>('exam');

  const activeExam = state.activeExam;

  const questions: DrivingExamQuestion[] = useMemo(() => {
    if (!activeExam) return [];
    return activeExam.questionIds.map((id) => getDrivingQuestionById(id));
  }, [activeExam]);

  const currentQuestion =
    activeExam && questions.length > 0
      ? questions[
          Math.min(Math.max(0, activeExam.currentIndex), questions.length - 1)
        ]
      : null;

  // Live exam countdown timer
  const isExamTicking = Boolean(
    activeExam &&
      !activeExam.finished &&
      !timerPaused &&
      activeExam.secondsLeft > 0
  );

  useEffect(() => {
    if (!isExamTicking) return;
    const interval = window.setInterval(() => {
      updateActiveExam((prev, full) => {
        if (prev.finished) return full;
        const nextSecs = Math.max(0, prev.secondsLeft - 1);
        if (nextSecs === 0) {
          let score = 0;
          prev.questionIds.forEach((qid, idx) => {
            const q = getDrivingQuestionById(qid);
            if (prev.answers[idx] === q.correctIndex) score += 1;
          });
          const answeredCount = Object.keys(prev.answers).length;
          return {
            ...full,
            totalUniqueAnswered: full.totalUniqueAnswered + answeredCount,
            completedCount: full.completedCount + 1,
            bestScore: Math.max(full.bestScore, score),
            activeExam: {
              ...prev,
              secondsLeft: 0,
              finished: true,
              lastScore: score,
            },
          };
        }
        return {
          ...full,
          activeExam: {
            ...prev,
            secondsLeft: nextSecs,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isExamTicking, updateActiveExam]);

  // Keyboard navigation during active test
  useEffect(() => {
    if (!activeExam || activeExam.finished) return;
    const examMode = activeExam.mode;
    const qLen = activeExam.questionIds.length;
    const currIdx = activeExam.currentIndex;

    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      let optIdx = -1;
      if (key === '1' || key === 'a') optIdx = 0;
      else if (key === '2' || key === 'b') optIdx = 1;
      else if (key === '3' || key === 'c') optIdx = 2;
      else if (key === '4' || key === 'd') optIdx = 3;

      if (optIdx >= 0) {
        e.preventDefault();
        updateActiveExam((prev, full) => {
          if (prev.finished) return full;
          if (prev.mode === 'study' && prev.answers[prev.currentIndex] !== undefined) {
            return full;
          }
          return {
            ...full,
            activeExam: {
              ...prev,
              answers: { ...prev.answers, [prev.currentIndex]: optIdx },
            },
          };
        });
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateActiveExam((prev, full) => ({
          ...full,
          activeExam: {
            ...prev,
            currentIndex: Math.min(qLen - 1, currIdx + 1),
          },
        }));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateActiveExam((prev, full) => ({
          ...full,
          activeExam: {
            ...prev,
            currentIndex: Math.max(0, currIdx - 1),
          },
        }));
      } else if (key === 'f' && examMode) {
        e.preventDefault();
        updateActiveExam((prev, full) => {
          const exists = prev.flaggedIds.includes(prev.currentIndex);
          return {
            ...full,
            activeExam: {
              ...prev,
              flaggedIds: exists
                ? prev.flaggedIds.filter((i) => i !== prev.currentIndex)
                : [...prev.flaggedIds, prev.currentIndex],
            },
          };
        });
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExam, updateActiveExam]);

  function markPhotoFailed(key: ExamPhotoKey) {
    setFailedPhotos((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }

  function handleSelectAnswer(optionIdx: number) {
    updateActiveExam((prev, full) => {
      if (prev.finished) return full;
      // In study mode, lock answer once chosen so user reads immediate correction
      if (prev.mode === 'study' && prev.answers[prev.currentIndex] !== undefined) {
        return full;
      }
      return {
        ...full,
        activeExam: {
          ...prev,
          answers: { ...prev.answers, [prev.currentIndex]: optionIdx },
        },
      };
    });
  }

  function goToQuestion(idx: number) {
    updateActiveExam((prev, full) => ({
      ...full,
      activeExam: {
        ...prev,
        currentIndex: Math.min(
          Math.max(0, idx),
          Math.max(0, prev.questionIds.length - 1)
        ),
      },
    }));
  }

  function toggleFlag(idx: number) {
    updateActiveExam((prev, full) => {
      const exists = prev.flaggedIds.includes(idx);
      return {
        ...full,
        activeExam: {
          ...prev,
          flaggedIds: exists
            ? prev.flaggedIds.filter((i) => i !== idx)
            : [...prev.flaggedIds, idx],
        },
      };
    });
  }

  function finishExamNow() {
    updateActiveExam((prev, full) => {
      if (prev.finished) return full;
      let score = 0;
      prev.questionIds.forEach((qid, idx) => {
        const q = getDrivingQuestionById(qid);
        if (prev.answers[idx] === q.correctIndex) score += 1;
      });
      const answeredCount = Object.keys(prev.answers).length;
      return {
        ...full,
        totalUniqueAnswered: full.totalUniqueAnswered + answeredCount,
        completedCount: full.completedCount + 1,
        bestScore: Math.max(full.bestScore, score),
        activeExam: {
          ...prev,
          finished: true,
          lastScore: score,
        },
      };
    });
    setReviewFilter('all');
  }

  function handleStartFreshTest(mode: DrivingExamMode) {
    setTimerPaused(false);
    setReviewFilter('all');
    startNewExam(mode);
  }

  // Remaining unique pool stats
  const remainingUniqueCount = Math.max(0, TOTAL_EXAM_QUESTIONS - state.cursor);
  const answeredTotal = activeExam ? Object.keys(activeExam.answers).length : 0;

  // -------------------------------------------------------------------------
  // 1. Launch / Setup View (No Active Exam)
  // -------------------------------------------------------------------------
  if (!activeExam || !currentQuestion) {
    const categories = Object.entries(EXAM_CATEGORY_LABELS) as [
      ExamCategoryId,
      string,
    ][];

    return (
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left 7 Cols: 2026 Modern Driving Exam Hero & Mode Selection */}
          <section
            aria-label="Apresentação do Teste de Condução 2026"
            className="lg:col-span-7 rounded-3xl border border-hairline bg-panel overflow-hidden flex flex-col justify-between"
          >
            <div className="relative aspect-[16/9] w-full bg-slate-950 overflow-hidden">
              {failedPhotos.roundabout ? (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <GraduationCap className="w-12 h-12" aria-hidden="true" />
                </div>
              ) : (
                <Image
                  src={EXAM_PHOTOS.roundabout.src}
                  alt={EXAM_PHOTOS.roundabout.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 760px"
                  referrerPolicy="no-referrer"
                  onError={() => markPhotoFailed('roundabout')}
                  className="object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#060911] via-[#060911]/55 to-black/20"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col gap-2">
                <span className="text-xs font-bold text-amber-300 tracking-wide">
                  Exame Teórico DTSER · Atualizado 2026
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance leading-tight">
                  Teste de Condução em Perguntas e Respostas com Imagem
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
                  Responda a um conjunto inédito de{' '}
                  <strong className="text-white font-bold">
                    {EXAM_QUESTION_COUNT} perguntas
                  </strong>{' '}
                  selecionadas sem repetição a partir de uma base de dados de{' '}
                  <strong className="text-amber-300 font-mono tabular-nums">
                    {formatNumberSpaced(TOTAL_EXAM_QUESTIONS)}
                  </strong>{' '}
                  questões oficiais de trânsito em Angola.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-4">
              {/* Mode Selector */}
              <div
                role="radiogroup"
                aria-label="Escolha o modo do teste de condução"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedStartMode === 'exam'}
                  onClick={() => setSelectedStartMode('exam')}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                    selectedStartMode === 'exam'
                      ? 'border-gold bg-gold-soft ring-1 ring-inset ring-gold/40'
                      : 'border-hairline bg-panel-elevated hover:border-gold/45'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                      <Clock className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      <span>Exame Oficial (50 Perguntas)</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-gold tabular-nums">
                      45 min
                    </span>
                  </span>
                  <span className="text-xs text-ink-muted leading-relaxed">
                    Simulação realista com correção e explicação jurídica no final. Aprovação mínima: 38/50.
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedStartMode === 'study'}
                  onClick={() => setSelectedStartMode('study')}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                    selectedStartMode === 'study'
                      ? 'border-gold bg-gold-soft ring-1 ring-inset ring-gold/40'
                      : 'border-hairline bg-panel-elevated hover:border-gold/45'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
                      <BookOpen className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      <span>Treino Comentado (50 Perguntas)</span>
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-accent tabular-nums">
                      Imediato
                    </span>
                  </span>
                  <span className="text-xs text-ink-muted leading-relaxed">
                    Mostra imediatamente a resposta certa e a fundamentação legal do Código de Estrada após cada escolha.
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleStartFreshTest(selectedStartMode)}
                className="min-h-[50px] w-full px-5 py-3 rounded-2xl bg-gold hover:opacity-95 text-slate-950 font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer shadow-sm whitespace-nowrap"
              >
                <GraduationCap className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Iniciar Teste de 50 Perguntas Inéditas</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Right 5 Cols: Anti-Repeat Database Metrics & Coverage */}
          <aside
            aria-label="Estatísticas da base de dados sem repetição"
            className="lg:col-span-5 flex flex-col gap-4 justify-between"
          >
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 flex flex-col gap-4 shadow-lg flex-1 justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-amber-400">
                  Controlo Anti-Repetição Ativo
                </span>
                <h3 className="font-display text-xl font-extrabold text-white tracking-tight">
                  Base de Dados Rodoviária
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Cada candidato recebe blocos exclusivos de 50 questões únicas. Nenhuma pergunta volta a repetir entre exames.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <span className="text-[11px] text-slate-400 block">
                    Total na Base
                  </span>
                  <span className="font-mono text-xl font-extrabold text-amber-400 tabular-nums mt-0.5 block">
                    {formatNumberSpaced(TOTAL_EXAM_QUESTIONS)}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <span className="text-[11px] text-slate-400 block">
                    Por Candidato / Teste
                  </span>
                  <span className="font-mono text-xl font-extrabold text-white tabular-nums mt-0.5 block">
                    {EXAM_QUESTION_COUNT} perguntas
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <span className="text-[11px] text-slate-400 block">
                    Inéditas Restantes
                  </span>
                  <span className="font-mono text-lg font-extrabold text-emerald-400 tabular-nums mt-0.5 block">
                    {formatNumberSpaced(remainingUniqueCount)}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10">
                  <span className="text-[11px] text-slate-400 block">
                    Melhor Pontuação
                  </span>
                  <span className="font-mono text-lg font-extrabold text-white tabular-nums mt-0.5 block">
                    {state.completedCount > 0
                      ? `${state.bestScore} / ${EXAM_QUESTION_COUNT}`
                      : 'Sem exames'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                <span className="text-xs font-bold text-slate-200">
                  6 Áreas Avaliadas (54 000 questões cada)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
                  {categories.map(([, label]) => (
                    <div
                      key={label}
                      className="flex items-center gap-2 py-1 min-w-0"
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-amber-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 2. Results & Detailed Review Dashboard (Finished 50-Question Exam)
  // -------------------------------------------------------------------------
  if (activeExam.finished) {
    const score =
      activeExam.lastScore ??
      questions.reduce(
        (acc, q, idx) => (activeExam.answers[idx] === q.correctIndex ? acc + 1 : acc),
        0
      );
    const passed = score >= EXAM_PASS_SCORE;
    const pct = Math.round((score / EXAM_QUESTION_COUNT) * 100);
    const timeUsedSeconds = EXAM_DURATION_SECONDS - activeExam.secondsLeft;

    const categoryBreakdown = (
      Object.keys(EXAM_CATEGORY_LABELS) as ExamCategoryId[]
    ).map((cat) => {
      let total = 0;
      let correct = 0;
      questions.forEach((q, idx) => {
        if (q.category === cat) {
          total += 1;
          if (activeExam.answers[idx] === q.correctIndex) correct += 1;
        }
      });
      return {
        id: cat,
        label: EXAM_CATEGORY_LABELS[cat],
        total,
        correct,
        pct: total > 0 ? Math.round((correct / total) * 100) : 0,
      };
    });

    const filteredReview = questions
      .map((q, idx) => ({
        question: q,
        index: idx,
        userAnswer: activeExam.answers[idx],
        isCorrect: activeExam.answers[idx] === q.correctIndex,
      }))
      .filter((entry) => {
        if (reviewFilter === 'wrong') return !entry.isCorrect;
        if (reviewFilter === 'correct') return entry.isCorrect;
        return true;
      });

    return (
      <div className="flex flex-col gap-6">
        {/* Verdict & Summary Grid */}
        <section
          aria-label="Resultado final do teste de condução"
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
        >
          <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#0C1428] to-[#070B14] text-white border border-white/10 shadow-xl flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wide ${
                    passed ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {passed ? (
                    <Award className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {passed
                      ? 'APROVADO NO TESTE TEÓRICO'
                      : 'REPROVADO — CONTINUE A PRATICAR'}
                  </span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
                  Pontuação: {score} de {EXAM_QUESTION_COUNT} ({pct}%)
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                  {passed
                    ? `Excelente desempenho: superou a nota mínima oficial de ${EXAM_PASS_SCORE}/${EXAM_QUESTION_COUNT} respostas certas em ${formatTimer(timeUsedSeconds)}.`
                    : `Atingiu ${score} respostas corretas. A aprovação exige pelo menos ${EXAM_PASS_SCORE}/${EXAM_QUESTION_COUNT} (76%). Reveja abaixo as questões falhadas e inicie um novo lote de 50 perguntas inéditas.`}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 text-right shrink-0">
                <span className="text-[11px] text-slate-400 block">
                  Tempo utilizado
                </span>
                <span className="font-mono text-xl font-extrabold text-amber-400 tabular-nums">
                  {formatTimer(timeUsedSeconds)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => handleStartFreshTest(activeExam.mode)}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Novo Teste (50 Novas Perguntas)</span>
              </button>

              <button
                type="button"
                onClick={exitActiveExam}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Mudar Modo</span>
              </button>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="lg:col-span-5 p-6 rounded-3xl border border-hairline bg-panel flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Desempenho por Matéria
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                {formatNumberSpaced(remainingUniqueCount)} perguntas inéditas ainda disponíveis sem repetição.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {categoryBreakdown.map((cat) => (
                <div key={cat.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-ink truncate">
                      {cat.label}
                    </span>
                    <span className="font-mono font-bold text-ink-muted tabular-nums shrink-0">
                      {cat.correct}/{cat.total} ({cat.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-panel-elevated overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cat.pct >= 75
                          ? 'bg-emerald-accent'
                          : cat.pct >= 50
                            ? 'bg-gold'
                            : 'bg-crimson'
                      }`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed Question-by-Question Review */}
        <section
          aria-label="Revisão das 50 perguntas"
          className="p-5 sm:p-6 rounded-3xl border border-hairline bg-panel flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Revisão Comentada das 50 Questões
              </h3>
              <p className="text-xs text-ink-muted">
                Confira cada resposta e a fundamentação legal correspondente.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrar revisão de perguntas"
              className="flex items-center gap-1 p-1 rounded-xl bg-panel-elevated border border-hairline"
            >
              {(
                [
                  { id: 'all', label: `Todas (${EXAM_QUESTION_COUNT})` },
                  {
                    id: 'wrong',
                    label: `Erradas (${EXAM_QUESTION_COUNT - score})`,
                  },
                  { id: 'correct', label: `Corretas (${score})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  aria-pressed={reviewFilter === tab.id}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    reviewFilter === tab.id
                      ? 'bg-gold text-slate-950 shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReview.map(({ question, index, userAnswer, isCorrect }) => {
              const photo = EXAM_PHOTOS[question.photoKey];
              return (
                <article
                  key={question.id}
                  className={`rounded-2xl border p-4 flex flex-col gap-3 ${
                    isCorrect
                      ? 'border-emerald-accent/35 bg-emerald-soft/40'
                      : 'border-crimson/35 bg-crimson-soft/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-ink tabular-nums">
                      #{String(index + 1).padStart(2, '0')} · {question.displayCode}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isCorrect ? 'text-emerald-accent' : 'text-crimson'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isCorrect ? 'Correta' : 'Incorreta'}</span>
                    </span>
                  </div>

                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-900">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 460px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    {question.signSpec && (
                      <div className="absolute left-3 bottom-3">
                        <RoadSignVisualCard sign={question.signSpec} />
                      </div>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-ink leading-snug">
                    {question.prompt}
                  </h4>

                  <div className="flex flex-col gap-1.5 text-xs">
                    {userAnswer !== undefined && !isCorrect && (
                      <p className="text-crimson font-semibold">
                        Sua resposta ({OPTION_LETTERS[userAnswer]}):{' '}
                        {question.options[userAnswer]}
                      </p>
                    )}
                    {userAnswer === undefined && (
                      <p className="text-crimson font-semibold">
                        Sem resposta selecionada
                      </p>
                    )}
                    <p className="text-emerald-accent font-semibold">
                      Resposta certa ({OPTION_LETTERS[question.correctIndex]}):{' '}
                      {question.options[question.correctIndex]}
                    </p>
                  </div>

                  <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-hairline">
                    {question.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // 3. Active 50-Question Exam Cockpit (Two-Zone Split Layout)
  // -------------------------------------------------------------------------
  const currentIdx = activeExam.currentIndex;
  const userChoice = activeExam.answers[currentIdx];
  const hasAnsweredCurrent = userChoice !== undefined;
  const isFlagged = activeExam.flaggedIds.includes(currentIdx);
  const showInstantFeedback =
    activeExam.mode === 'study' && hasAnsweredCurrent;
  const currentPhoto = EXAM_PHOTOS[currentQuestion.photoKey];
  const progressPct = Math.round((answeredTotal / EXAM_QUESTION_COUNT) * 100);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Visual Stage + Question + Answers */}
        <section
          aria-label="Área da questão do exame de condução"
          className="lg:col-span-8 rounded-3xl border border-hairline bg-panel p-5 sm:p-6 flex flex-col gap-5"
        >
          {/* Top Question Metadata & Timer Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="font-mono font-extrabold text-gold tabular-nums">
                Questão {String(currentIdx + 1).padStart(2, '0')} / {EXAM_QUESTION_COUNT}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-ink">
                {currentQuestion.categoryLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {currentQuestion.displayCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.difficulty}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFlag(currentIdx)}
                aria-pressed={isFlagged}
                className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isFlagged
                    ? 'border-gold bg-gold-soft text-gold'
                    : 'border-hairline bg-panel-elevated text-ink-muted hover:text-ink'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isFlagged ? 'Marcada' : 'Marcar'}</span>
              </button>

              <div className="min-h-[36px] px-3 py-1 rounded-xl border border-hairline bg-panel-elevated inline-flex items-center gap-2 font-mono text-xs font-extrabold tabular-nums text-ink">
                <Clock
                  className={`w-3.5 h-3.5 ${
                    activeExam.secondsLeft <= 300 ? 'text-crimson' : 'text-gold'
                  }`}
                  aria-hidden="true"
                />
                <span>{formatTimer(activeExam.secondsLeft)}</span>
                {activeExam.mode === 'study' && (
                  <button
                    type="button"
                    onClick={() => setTimerPaused((p) => !p)}
                    aria-label={timerPaused ? 'Retomar cronómetro' : 'Pausar cronómetro'}
                    className="text-ink-muted hover:text-gold cursor-pointer"
                  >
                    {timerPaused ? (
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 1px Crisp Progress Bar */}
          <div className="h-1.5 w-full rounded-full bg-panel-elevated overflow-hidden">
            <div
              className="h-full rounded-full bg-gold transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Animated Question Stage */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5"
            >
              {/* 16:9 Road Photograph + Optional Official Road Sign Card */}
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-slate-950 border border-hairline">
                {failedPhotos[currentQuestion.photoKey] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                    <ImageIcon className="w-8 h-8" aria-hidden="true" />
                    <span className="font-mono text-xs">
                      {currentQuestion.displayCode}
                    </span>
                  </div>
                ) : (
                  <Image
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 820px"
                    referrerPolicy="no-referrer"
                    onError={() => markPhotoFailed(currentQuestion.photoKey)}
                    className="object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10"
                />

                <div className="absolute inset-x-0 top-0 p-3.5 sm:p-4 flex items-center justify-between gap-2 text-xs text-slate-200">
                  <span className="font-mono font-bold text-amber-300 drop-shadow">
                    {currentQuestion.legalRef}
                  </span>
                  <span className="font-mono font-semibold text-slate-200 tabular-nums drop-shadow">
                    Sem repetição · Base {formatNumberSpaced(TOTAL_EXAM_QUESTIONS)}
                  </span>
                </div>

                {currentQuestion.signSpec && (
                  <div className="absolute left-3.5 bottom-3.5 sm:left-5 sm:bottom-5">
                    <RoadSignVisualCard sign={currentQuestion.signSpec} />
                  </div>
                )}
              </div>

              {/* Question Headline */}
              <h2 className="font-display text-lg sm:text-2xl font-extrabold text-ink tracking-tight text-balance leading-snug">
                {currentQuestion.prompt}
              </h2>

              {/* 4 Tactile Answer Options */}
              <div
                role="radiogroup"
                aria-label="Opções de resposta"
                className="flex flex-col gap-2.5"
              >
                {currentQuestion.options.map((optionText, optIdx) => {
                  const isSelected = userChoice === optIdx;
                  const isRightOption = currentQuestion.correctIndex === optIdx;

                  let cardClasses =
                    'border-hairline bg-panel-elevated hover:border-gold/60 text-ink';
                  let letterClasses =
                    'bg-panel border border-hairline text-ink-muted';

                  if (showInstantFeedback) {
                    if (isRightOption) {
                      cardClasses =
                        'border-emerald-accent bg-emerald-soft text-ink ring-1 ring-inset ring-emerald-accent/40';
                      letterClasses =
                        'bg-emerald-accent border-emerald-accent text-white';
                    } else if (isSelected && !isRightOption) {
                      cardClasses =
                        'border-crimson bg-crimson-soft text-ink ring-1 ring-inset ring-crimson/40';
                      letterClasses = 'bg-crimson border-crimson text-white';
                    }
                  } else if (isSelected) {
                    cardClasses =
                      'border-gold bg-gold-soft text-ink ring-1 ring-inset ring-gold/45';
                    letterClasses = 'bg-gold border-gold text-slate-950';
                  }

                  return (
                    <button
                      key={`${currentQuestion.id}-${OPTION_LETTERS[optIdx]}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectAnswer(optIdx)}
                      className={`group w-full min-h-[54px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${cardClasses}`}
                    >
                      <span className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${letterClasses}`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm font-medium leading-snug">
                          {optionText}
                        </span>
                      </span>

                      {showInstantFeedback && isRightOption && (
                        <CheckCircle2
                          className="w-5 h-5 text-emerald-accent shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {showInstantFeedback && isSelected && !isRightOption && (
                        <XCircle
                          className="w-5 h-5 text-crimson shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {!showInstantFeedback && isSelected && (
                        <Check
                          className="w-4 h-4 text-gold stroke-[2.75] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Study Mode Instant Legal Explanation */}
              {showInstantFeedback && (
                <div
                  className={`p-4 rounded-2xl border flex items-start gap-3 ${
                    userChoice === currentQuestion.correctIndex
                      ? 'border-emerald-accent/35 bg-emerald-soft'
                      : 'border-gold/40 bg-gold-soft'
                  }`}
                >
                  <Scale
                    className="w-5 h-5 text-gold shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-ink">
                      {userChoice === currentQuestion.correctIndex
                        ? 'Resposta Correta · Enquadramento Legal'
                        : `Resposta Certa: Opção ${OPTION_LETTERS[currentQuestion.correctIndex]}`}
                    </span>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Question Navigation Footer */}
          <div className="pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => goToQuestion(currentIdx - 1)}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-hairline bg-panel-elevated hover:border-gold/50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Anterior</span>
            </button>

            <span className="hidden sm:inline text-[11px] text-ink-muted">
              Atalhos: teclas A–D ou 1–4 para responder · ← → para navegar
            </span>

            {currentIdx < EXAM_QUESTION_COUNT - 1 ? (
              <button
                type="button"
                onClick={() => goToQuestion(currentIdx + 1)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-gold hover:opacity-90 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-opacity cursor-pointer"
              >
                <span>Próxima</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishExamNow}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-accent hover:opacity-90 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-opacity cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Finalizar Teste (50)</span>
              </button>
            )}
          </div>
        </section>

        {/* Right 4 Cols: 50-Question Matrix Navigator & Finish Control */}
        <aside
          aria-label="Grelha das 50 perguntas do exame"
          className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-4"
        >
          <div className="p-5 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-amber-400">
                  {activeExam.mode === 'exam'
                    ? 'Modo Exame Oficial'
                    : 'Modo Treino Comentado'}
                </span>
                <h3 className="font-display text-base font-bold text-white">
                  Progresso ({answeredTotal}/{EXAM_QUESTION_COUNT})
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                {progressPct}%
              </span>
            </div>

            {/* 50-Button Compact Navigation Matrix */}
            <div
              role="grid"
              aria-label="Saltar para pergunta de 1 a 50"
              className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5"
            >
              {activeExam.questionIds.map((qid, idx) => {
                const isCurrent = idx === currentIdx;
                const ans = activeExam.answers[idx];
                const isAns = ans !== undefined;
                const flagged = activeExam.flaggedIds.includes(idx);
                const qObj =
                  activeExam.mode === 'study' && isAns
                    ? getDrivingQuestionById(qid)
                    : null;
                const studyCorrect = qObj ? ans === qObj.correctIndex : false;

                let cellStyle =
                  'bg-white/[0.05] border-white/10 text-slate-300 hover:border-amber-400/50';
                if (isCurrent) {
                  cellStyle =
                    'bg-amber-400 border-amber-400 text-slate-950 font-extrabold ring-2 ring-amber-400/35';
                } else if (activeExam.mode === 'study' && isAns) {
                  cellStyle = studyCorrect
                    ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-300'
                    : 'bg-red-500/25 border-red-400/60 text-red-300';
                } else if (isAns) {
                  cellStyle =
                    'bg-amber-400/20 border-amber-400/50 text-amber-300 font-bold';
                } else if (flagged) {
                  cellStyle =
                    'bg-white/10 border-amber-300 text-amber-200';
                }

                return (
                  <button
                    key={qid}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    aria-label={`Pergunta ${idx + 1}${isAns ? ', respondida' : ''}${flagged ? ', marcada' : ''}`}
                    className={`min-h-[36px] rounded-xl border font-mono text-xs tabular-nums flex items-center justify-center relative transition-colors cursor-pointer ${cellStyle}`}
                  >
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={finishExamNow}
                className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  Finalizar &amp; Corrigir ({answeredTotal}/{EXAM_QUESTION_COUNT})
                </span>
              </button>

              <button
                type="button"
                onClick={exitActiveExam}
                className="min-h-[38px] w-full px-4 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Voltar ao Ecrã Inicial do Teste
              </button>
            </div>
          </div>

          <p className="text-xs text-ink-muted px-1 leading-relaxed tabular-nums">
            Garantia anti-repetição: bloco único de {EXAM_QUESTION_COUNT} perguntas de uma base de {formatNumberSpaced(TOTAL_EXAM_QUESTIONS)} questões ({formatNumberSpaced(remainingUniqueCount)} restantes inéditas).
          </p>
        </aside>
      </div>
    </div>
  );
}
