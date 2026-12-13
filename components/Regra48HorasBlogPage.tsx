'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import trafficStopImg from '@/src/assets/images/blog_traffic_stop_angola_1797036690185.jpg';
import driverKitImg from '@/src/assets/images/driver_compliance_kit_1797031434993.jpg';
import heroRoadImg from '@/src/assets/images/hero_luanda_road_1797031434849.jpg';

interface Regra48HorasBlogPageProps {
  onOpenDocuments: () => void;
  onOpenSimulator: () => void;
}

const TOC_SECTIONS = [
  { id: 'o-que-e-regra-48h', label: '1. Fundamento Legal da Regra' },
  { id: 'documentos-abrangidos', label: '2. Documentos Abrangidos (Art. 83.º)' },
  { id: 'como-proceder-na-estrada', label: '3. Procedimento na Operação Stop' },
  { id: 'excecoes-e-agravamentos', label: '4. Exceções e Agravamentos' },
  { id: 'boas-praticas-condutor', label: '5. Boas Práticas do Condutor' },
];

export default function Regra48HorasBlogPage({
  onOpenDocuments,
  onOpenSimulator,
}: Regra48HorasBlogPageProps) {
  const [stopImgFailed, setStopImgFailed] = useState(false);
  const [kitImgFailed, setKitImgFailed] = useState(false);
  const [roadImgFailed, setRoadImgFailed] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Long-Form Editorial Blog Column (8 cols) */}
      <article
        aria-label="Artigo completo sobre a Regra das 48 Horas e Regras de Trânsito"
        className="lg:col-span-8 rounded-3xl border border-hairline bg-panel shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden"
      >
        {/* Blog Hero Figure */}
        <figure className="relative w-full aspect-[16/9] bg-[#070B14] overflow-hidden">
          {!stopImgFailed ? (
            <Image
              src={trafficStopImg}
              alt="Fiscalização rodoviária ordeira numa avenida urbana em Luanda com condutor a apresentar documentos ao agente de trânsito"
              fill
              sizes="(max-width: 1024px) 100vw, 820px"
              priority
              referrerPolicy="no-referrer"
              onError={() => setStopImgFailed(true)}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400">
              <ShieldCheck className="w-12 h-12" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
          <figcaption className="absolute bottom-4 left-5 right-5 text-xs text-slate-200 leading-snug">
            Fiscalização de trânsito em Angola: apresentar documentação válida com urbanidade facilita o enquadramento legal correto da ocorrência.
          </figcaption>
        </figure>

        {/* Classical Editorial Prose Body */}
        <div className="p-6 sm:p-9 lg:p-10 max-w-[74ch] mx-auto flex flex-col gap-7">
          {/* Unboxed Blog Meta + H1 Title */}
          <header className="flex flex-col gap-4 pb-6 border-b border-hairline">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-gold">
              <span>Guia Jurídico Rodoviário</span>
              <span aria-hidden="true" className="text-ink-subtle">
                ·
              </span>
              <span className="text-ink-muted">Código de Estrada (Art. 83.º)</span>
              <span aria-hidden="true" className="text-ink-subtle">
                ·
              </span>
              <span className="text-ink-muted">Leitura estimada: 6 min</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-ink tracking-tight text-balance leading-[1.15]">
              Regra das 48 Horas no Código de Estrada: Como Apresentar Documentos Esquecidos e Evitar o Agravamento da Coima
            </h1>

            <p className="text-base sm:text-[17px] text-ink-muted leading-[1.78] text-pretty">
              Esqueceu um documento válido em casa durante uma fiscalização? Tem até 48 horas para apresentá-lo num posto policial (DTSER/PN) e evitar o agravamento da coima. Embora muitos condutores angolanos desconheçam o alcance exato desta proteção prevista no ordenamento rodoviário, compreender como funciona o prazo legal de apresentação posterior faz toda a diferença entre uma simples regularização administrativa e uma penalização pecuniária pesada ou mesmo a imobilização desnecessária da viatura durante uma Operação Stop.
            </p>
          </header>

          {/* Section 1 (H2 + H3) */}
          <section
            id="o-que-e-regra-48h"
            className="scroll-mt-20 flex flex-col gap-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              1. O que é a Regra das 48 Horas e qual o seu fundamento legal
            </h2>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              O Código de Estrada de Angola (aprovado pelo Decreto-Lei n.º 5/08) estabelece no seu Artigo 83.º a obrigação de todo o condutor fazer-se acompanhar, sempre que circula na via pública, dos documentos originais que comprovam a sua habilitação legal e a conformidade técnica e fiscal do veículo. Contudo, o legislador reconheceu que falhas humanas pontuais acontecem — como trocar de carteira ou deixar o livrete em outra pasta antes de sair para o trabalho. Por essa razão, a lei distingue claramente a ausência momentânea do papel físico da inexistência ou caducidade real do direito de conduzir, concedendo uma janela de 48 horas para que o cidadão comprove junto das autoridades competentes (Direcção de Trânsito e Segurança Rodoviária — DTSER ou esquadra da Polícia Nacional indicada no auto) que já estava em situação regular no momento exato da abordagem.
            </p>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              1.1 Diferença entre esquecimento momentâneo e falta absoluta de habilitação
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              É fundamental não confundir o esquecimento temporário de um título emitido e válido com a tentativa de regularizar um documento após a fiscalização. Quando o condutor comparece ao posto policial dentro das 48 horas estipuladas, o agente administrativo verifica obrigatoriamente a data de emissão e a data de validade impressas na Carta de Condução, na apólice do Seguro Obrigatório ou no comprovativo da Taxa de Circulação. Se a emissão for posterior à hora registada no Auto de Transgressão, a autoridade conclui que o documento não existia nem estava válido no instante da paragem, aplicando integralmente a coima por infração grave ou muito grave e afastando o benefício da simples apresentação tardia.
            </p>
          </section>

          {/* Editorial Inline Image 2 */}
          <figure className="my-1 rounded-2xl overflow-hidden border border-hairline bg-panel-elevated">
            <div className="relative w-full aspect-[16/9] bg-[#070B14]">
              {!kitImgFailed ? (
                <Image
                  src={driverKitImg}
                  alt="Documentos obrigatórios de condução, chaves da viatura e telemóvel organizados antes da viagem"
                  fill
                  sizes="(max-width: 1024px) 100vw, 720px"
                  referrerPolicy="no-referrer"
                  onError={() => setKitImgFailed(true)}
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <ClipboardCheck className="w-10 h-10" aria-hidden="true" />
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3 text-xs text-ink-muted border-t border-hairline leading-relaxed">
              Organizar o conjunto dos seis documentos obrigatórios do Art. 83.º num único porta-documentos reduz drasticamente o risco de autuação em fiscalizações rotineiras.
            </figcaption>
          </figure>

          {/* Section 2 (H2 + H3) */}
          <section
            id="documentos-abrangidos"
            className="scroll-mt-20 flex flex-col gap-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              2. Quais os documentos abrangidos pelo prazo de 48 horas
            </h2>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              Em regra, o mecanismo de apresentação diferida abrange os documentos pessoais e do veículo exigidos durante a condução quotidiana, desde que a sua validade estivesse plenamente ativa na data da abordagem policial. Estão incluídos o Bilhete de Identidade (ou Passaporte válido), a Carta de Condução correspondente à categoria do automóvel ou motociclo, o Livrete e Título de Registo de Propriedade (ou documento único equivalente), o certificado da apólice de Seguro Obrigatório de Responsabilidade Civil Automóvel, o talão da Taxa de Circulação e Fiscalização de Trânsito do ano em curso e a ficha da Inspeção Periódica Obrigatória para viaturas sujeitas a verificação técnica. Apresentar o conjunto original dentro do prazo evita que a ocorrência seja tratada como inexistência absoluta de título.
            </p>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              2.1 O caso específico do dístico de seguro e da inspeção periódica
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              Muitos automobilistas são autuados mesmo tendo pago o seguro anual, simplesmente porque não afixaram o dístico no canto do para-brisas ou deixaram o certificado guardado na gaveta de casa após a renovação. Nestas situações, a falta do dístico visível configura uma contraordenação leve prevista no Código de Estrada, mas apresentar a apólice válida nas 48 horas seguintes prova perante a DTSER que o veículo circulava devidamente coberto contra terceiros. Isso impede que o processo evolua para uma apreensão prolongada do veículo ou para a aplicação da moldura máxima associada à circulação sem seguro obrigatório, salvaguardando o património do proprietário.
            </p>
          </section>

          {/* Section 3 (H2 + two H3 subthemes) */}
          <section
            id="como-proceder-na-estrada"
            className="scroll-mt-20 flex flex-col gap-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              3. Passo a passo durante a Operação Stop e entrega na DTSER/PN
            </h2>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              3.1 Conduta recomendada perante o agente regulador de trânsito
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              Assim que receber sinal de paragem, abrande de forma gradual, ligue os indicadores de mudança de direção para encostar em segurança e mantenha as mãos visíveis enquanto aguarda o agente devidamente fardado e identificado. Informe com calma e transparência qual o documento que ficou em casa e disponibilize de imediato todos os restantes comprovativos que traz consigo, incluindo o seu documento de identificação pessoal para confirmar a titularidade da viatura. Solicite sempre o duplicado do Auto de Transgressão lavrado no local e confira se nele constam a data, a hora exata da abordagem, o artigo citado e o endereço do comando ou posto policial da DTSER/PN onde deverá efetuar a exibição documental. Recorde que nenhuma multa deve ser paga em dinheiro vivo ao agente na via pública, devendo qualquer liquidação ocorrer unicamente através da guia RUPE.
            </p>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              3.2 Como contar o prazo exato das 48 horas e obter o comprovativo
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              O prazo de 48 horas começa a contar a partir da hora registada no Auto de Transgressão ou na notificação emitida durante a fiscalização, correspondendo a dois dias corridos a contar do momento da paragem. Por segurança prática, recomenda-se comparecer ao posto policial logo na manhã do dia útil seguinte, levando os documentos originais acompanhados de fotocópias simples e da via do auto entregue pelo agente na estrada. Ao apresentar os documentos ao oficial de serviço, peça que seja registada a entrega com carimbo, data, hora e assinatura no comprovativo administrativo, guardando esse recibo consigo durante pelo menos seis meses para provar o cumprimento tempestivo caso o sistema demore a atualizar a baixa da ocorrência.
            </p>
          </section>

          {/* Editorial Inline Image 3 */}
          <figure className="my-1 rounded-2xl overflow-hidden border border-hairline bg-panel-elevated">
            <div className="relative w-full aspect-[16/9] bg-[#070B14]">
              {!roadImgFailed ? (
                <Image
                  src={heroRoadImg}
                  alt="Avenida Marginal de Luanda com circulação automóvel organizada ao entardecer"
                  fill
                  sizes="(max-width: 1024px) 100vw, 720px"
                  referrerPolicy="no-referrer"
                  onError={() => setRoadImgFailed(true)}
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Clock className="w-10 h-10" aria-hidden="true" />
                </div>
              )}
            </div>
            <figcaption className="px-4 py-3 text-xs text-ink-muted border-t border-hairline leading-relaxed">
              Cumprir os prazos de exibição (48 horas) e de pagamento voluntário via RUPE (15 dias úteis) evita custas adicionais e bloqueios administrativos no registo da viatura.
            </figcaption>
          </figure>

          {/* Section 4 (H2 + two H3 subthemes) */}
          <section
            id="excecoes-e-agravamentos"
            className="scroll-mt-20 flex flex-col gap-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              4. Quando a regra das 48 horas não se aplica e riscos do incumprimento
            </h2>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              4.1 Documentos caducados, falta de seguro ou ausência de carta
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              A tolerância das 48 horas protege apenas quem possui documentos válidos e deixou de os transportar consigo naquele deslocamento específico. Não existe possibilidade de invocar esta regra quando a Carta de Condução está com o prazo expirado há meses, quando o Seguro Obrigatório não foi contratado ou quando o condutor nunca obteve habilitação legal para a categoria do veículo que conduz. Nesses casos de irregularidade material, a autoridade policial pode determinar a retenção ou apreensão imediata da viatura ao abrigo do Código de Estrada, aplicando coimas severas em UCF acrescidas do adicional legal de 10% e, nos casos de condução sem carta, encaminhando participação para responsabilização nos termos da lei.
            </p>

            <h3 className="font-display text-lg font-bold text-ink mt-1">
              4.2 Consequências de ultrapassar o prazo sem apresentação
            </h3>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              Deixar passar as 48 horas sem comparecer ao posto policial designado transforma uma situação facilmente sanável num problema administrativo e financeiro consideravelmente mais caro. Sem a prova da existência dos documentos válidos dentro da janela legal, o processo segue como falta de documentação comprovada, podendo gerar o agravamento da coima para escalões superiores em UCF e o bloqueio de emissão de certidões ou averbamentos futuros na viatura até liquidação integral da dívida. Caso tenha havido emissão de guia RUPE, lembre-se ainda de que o pagamento voluntário deve ser concluído no prazo de 15 dias úteis (excluindo fins de semana e feriados nacionais de Angola) através do Multicaixa Express, ATM ou balcão bancário.
            </p>
          </section>

          {/* Section 5 (H2) */}
          <section
            id="boas-praticas-condutor"
            className="scroll-mt-20 flex flex-col gap-4"
          >
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight">
              5. Boas práticas para nunca ser surpreendido numa fiscalização
            </h2>

            <p className="text-[15px] text-ink-muted leading-[1.8]">
              A prevenção continua a ser a estratégia mais económica e tranquila para qualquer condutor que circula diariamente em Luanda ou nas restantes províncias do país. Mantenha uma bolsa fixa no interior do veículo apenas para os papéis do carro — Livrete, Título de Registo, comprovativo de Taxa de Circulação e certificado de Seguro — e guarde a Carta de Condução junto ao seu Bilhete de Identidade na carteira pessoal que leva sempre consigo. Utilize ainda fotografias legíveis no telemóvel apenas como apoio de consulta rápida de números e datas de validade, sabendo que a lei exige o documento físico original durante a condução ou na exibição posterior de 48 horas na esquadra.
            </p>

            <div className="p-5 rounded-2xl bg-panel-elevated border border-hairline flex flex-col gap-3 mt-1">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-accent shrink-0"
                  aria-hidden="true"
                />
                <span>Resumo rápido para guardar antes de conduzir</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-ink-muted leading-relaxed">
                <li>
                  <strong className="text-ink">1. Validade ativa:</strong>{' '}
                  Verifique Carta, Seguro e Inspeção antes de renovar apenas após vencer.
                </li>
                <li>
                  <strong className="text-ink">2. Endereço no auto:</strong>{' '}
                  Confirme no auto qual a esquadra ou posto da DTSER recebe o documento.
                </li>
                <li>
                  <strong className="text-ink">3. Recibo carimbado:</strong>{' '}
                  Exija comprovativo datado ao entregar o documento dentro das 48h.
                </li>
                <li>
                  <strong className="text-ink">4. Pagamento só via RUPE:</strong>{' '}
                  Nunca pague valores em numerário na via pública a título de coima.
                </li>
              </ul>
            </div>
          </section>
        </div>
      </article>

      {/* Right Sticky Editorial Sidebar (4 cols) */}
      <aside
        aria-label="Índice do artigo e atalhos"
        className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-4"
      >
        <div className="p-5 rounded-3xl border border-hairline bg-panel flex flex-col gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <BookOpen className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
            <span>Índice do Artigo</span>
          </div>

          <nav aria-label="Secções do artigo" className="flex flex-col gap-1">
            {TOC_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold text-ink-muted hover:text-ink hover:bg-panel-elevated transition-colors flex items-center justify-between gap-2"
              >
                <span>{sec.label}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="p-5 rounded-3xl bg-gradient-to-b from-[#0C1428] to-[#070B14] text-white border border-white/10 shadow-lg flex flex-col gap-4">
          <div className="flex items-start gap-2.5">
            <ShieldAlert
              className="w-5 h-5 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Verifique a sua Pasta de Bordo
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Confira agora os 6 documentos obrigatórios do Art. 83.º e calcule o prazo dos 15 dias úteis para pagamento voluntário via RUPE.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onOpenDocuments}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                <span>Abrir Checklist &amp; Prazo RUPE</span>
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenSimulator}
              className="min-h-[44px] w-full px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Calculator
                  className="w-4 h-4 text-amber-400"
                  aria-hidden="true"
                />
                <span>Simular Coimas em UCF</span>
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
