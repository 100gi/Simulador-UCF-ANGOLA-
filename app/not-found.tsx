import Link from 'next/link';
import { ArrowLeft, Scale } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-canvas text-ink flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-hairline bg-panel p-6 sm:p-8 text-center flex flex-col items-center gap-4 shadow-sm">
        <span className="w-12 h-12 rounded-2xl bg-gold-soft text-gold flex items-center justify-center">
          <Scale className="w-6 h-6" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-bold text-gold tabular-nums">
            Erro 404
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight text-balance">
            Página não encontrada
          </h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            O endereço solicitado não existe ou foi movido. Volte ao Simulador UCF Angola para calcular coimas, taxas e prazos RUPE.
          </p>
        </div>

        <Link
          href="/"
          className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-gold text-slate-950 text-xs font-extrabold inline-flex items-center gap-2 hover:opacity-95 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar ao Simulador UCF</span>
        </Link>
      </div>
    </main>
  );
}
