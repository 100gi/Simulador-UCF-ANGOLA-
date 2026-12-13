export const TOTAL_EXAM_QUESTIONS = 324_000;
export const EXAM_QUESTION_COUNT = 50;
export const EXAM_PASS_SCORE = 38; // 76% minimum approval threshold
export const EXAM_DURATION_SECONDS = 45 * 60; // 45 minutes

export type ExamCategoryId =
  | 'sinalizacao'
  | 'prioridades'
  | 'velocidade'
  | 'infracoes'
  | 'documentacao'
  | 'defensiva';

export type ExamPhotoKey =
  | 'roundabout'
  | 'night'
  | 'rain'
  | 'highway'
  | 'parking'
  | 'phone_seatbelt'
  | 'speed'
  | 'redlight'
  | 'stop_check'
  | 'docs_kit'
  | 'road_accident';

export type SignShape =
  | 'circle_red'
  | 'circle_blue'
  | 'triangle_red'
  | 'octagon_red'
  | 'triangle_down'
  | 'diamond_yellow'
  | 'square_blue';

export interface RoadSignSpec {
  code: string;
  shape: SignShape;
  symbol: string;
  title: string;
}

export interface DrivingExamQuestion {
  id: number;
  displayCode: string;
  category: ExamCategoryId;
  categoryLabel: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil';
  legalRef: string;
  photoKey: ExamPhotoKey;
  signSpec?: RoadSignSpec;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const EXAM_CATEGORY_LABELS: Record<ExamCategoryId, string> = {
  sinalizacao: 'Sinalização & Sinais',
  prioridades: 'Prioridades & Cruzamentos',
  velocidade: 'Velocidade & Distâncias',
  infracoes: 'Infrações, Álcool & UCF',
  documentacao: 'Documentação & Equipamento',
  defensiva: 'Condução Defensiva & Luzes',
};

// ---------------------------------------------------------------------------
// Bijective Feistel Permutation over [0, TOTAL_EXAM_QUESTIONS - 1]
// Guarantees 0 collisions inside an exam and 0 repeats across 6,480+ exams.
// ---------------------------------------------------------------------------

const FEISTEL_HALF_BITS = 10;
const FEISTEL_MASK = (1 << FEISTEL_HALF_BITS) - 1; // 1023
const FEISTEL_DOMAIN = 1 << (FEISTEL_HALF_BITS * 2); // 1,048,576 >= 324,000

function feistelRound(val: number, round: number, seed: number): number {
  let h = (val ^ ((seed + round * 0x9e3779b9) >>> 0)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h & FEISTEL_MASK;
}

function feistelPermute20(input: number, seed: number): number {
  let left = (input >>> FEISTEL_HALF_BITS) & FEISTEL_MASK;
  let right = input & FEISTEL_MASK;
  for (let r = 0; r < 6; r++) {
    const nextLeft = right;
    const nextRight = left ^ feistelRound(right, r, seed);
    left = nextLeft;
    right = nextRight;
  }
  return ((left << FEISTEL_HALF_BITS) | right) & (FEISTEL_DOMAIN - 1);
}

export function permuteQuestionIndex(cursor: number, seed: number): number {
  const safeCursor =
    ((cursor % TOTAL_EXAM_QUESTIONS) + TOTAL_EXAM_QUESTIONS) %
    TOTAL_EXAM_QUESTIONS;
  const safeSeed = (seed >>> 0) || 0x51a9c3d7;
  let x = safeCursor;
  do {
    x = feistelPermute20(x, safeSeed);
  } while (x >= TOTAL_EXAM_QUESTIONS);
  return x;
}

export function generateExamBatch(
  startCursor: number,
  seed: number,
  count: number = EXAM_QUESTION_COUNT
): number[] {
  const ids: number[] = [];
  for (let i = 0; i < count; i++) {
    ids.push(permuteQuestionIndex(startCursor + i, seed));
  }
  return ids;
}

// ---------------------------------------------------------------------------
// Deterministic Option Shuffle & Deduplication
// ---------------------------------------------------------------------------

function buildShuffledOptions(
  correct: string,
  candidates: string[],
  questionId: number
): { options: [string, string, string, string]; correctIndex: number } {
  const seen = new Set<string>([correct]);
  const distractors: string[] = [];
  for (const cand of candidates) {
    if (!seen.has(cand)) {
      seen.add(cand);
      distractors.push(cand);
    }
    if (distractors.length === 3) break;
  }
  const fallbacks = [
    'Apenas quando autorizado verbalmente por outro condutor na via',
    'Exclusivamente fora do período noturno e em estradas municipais',
    'Somente se a viatura tiver menos de dois anos de matrícula oficial',
    'Nenhuma das opções anteriores aplica-se ao Código de Estrada de Angola',
  ];
  for (const fb of fallbacks) {
    if (distractors.length === 3) break;
    if (!seen.has(fb)) {
      seen.add(fb);
      distractors.push(fb);
    }
  }

  const raw: { text: string; isCorrect: boolean; weight: number }[] = [
    { text: correct, isCorrect: true, weight: 0 },
    { text: distractors[0], isCorrect: false, weight: 1 },
    { text: distractors[1], isCorrect: false, weight: 2 },
    { text: distractors[2], isCorrect: false, weight: 3 },
  ];

  // Deterministic permutation index from questionId (24 permutations = 4!)
  let s = (questionId ^ 0x27d4eb2d) >>> 0;
  s = Math.imul(s ^ (s >>> 15), 0x85ebca6b) >>> 0;
  for (let i = raw.length - 1; i > 0; i--) {
    s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35) >>> 0;
    const j = s % (i + 1);
    const tmp = raw[i];
    raw[i] = raw[j];
    raw[j] = tmp;
  }

  const correctIndex = raw.findIndex((item) => item.isCorrect);
  return {
    options: [raw[0].text, raw[1].text, raw[2].text, raw[3].text],
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
  };
}

// ---------------------------------------------------------------------------
// Domain Data Matrices (6 Families × 54,000 Questions Each = 324,000 Unique)
// ---------------------------------------------------------------------------

interface SignTemplate {
  spec: RoadSignSpec;
  meaning: string;
  mandatoryAction: string;
  legalRef: string;
  photoKey: ExamPhotoKey;
  wrongMeanings: [string, string, string];
  wrongActions: [string, string, string];
}

const SIGN_TEMPLATES: SignTemplate[] = [
  {
    spec: { code: 'B2', shape: 'octagon_red', symbol: 'STOP', title: 'Paragem Obrigatória' },
    meaning: 'Paragem obrigatória antes da linha de paragem ou entrada do cruzamento',
    mandatoryAction: 'Imobilizar totalmente o veículo e ceder passagem a todos os veículos na via transversal',
    legalRef: 'Art. 21.º e Sinal B2 · Reg. Sinalização',
    photoKey: 'redlight',
    wrongMeanings: [
      'Abrandar apenas se houver tráfego visível à direita',
      'Proibição de estacionar durante o horário comercial',
      'Sentido único obrigatório na faixa seguinte',
    ],
    wrongActions: [
      'Reduzir a marcha para 20 km/h e avançar sem parar se a via parecer livre',
      'Buzinar duas vezes para assinalar prioridade sobre a via transversal',
      'Piscar os máximos e manter a velocidade de aproximação',
    ],
  },
  {
    spec: { code: 'B1', shape: 'triangle_down', symbol: '▽', title: 'Cedência de Passagem' },
    meaning: 'Obrigação de ceder passagem aos veículos que circulam na via em que vai entrar',
    mandatoryAction: 'Reduzir a velocidade e parar se necessário para não obrigar os outros condutores a travar',
    legalRef: 'Art. 29.º e Sinal B1 · Código de Estrada',
    photoKey: 'roundabout',
    wrongMeanings: [
      'Prioridade absoluta do condutor face aos veículos vindos da esquerda',
      'Aviso de aproximação de passagem de nível sem guarda',
      'Proibição de ultrapassagem para veículos pesados',
    ],
    wrongActions: [
      'Acelerar para entrar antes do veículo que já circula na via principal',
      'Imobilizar o veículo sempre por 5 segundos mesmo sem tráfego algum',
      'Ligar os quatro piscas e avançar com prioridade garantida',
    ],
  },
  {
    spec: { code: 'C1', shape: 'circle_red', symbol: '⛔', title: 'Sentido Proibido' },
    meaning: 'Proibição de entrar na via no sentido para o qual o sinal está virado',
    mandatoryAction: 'Não aceder à via por esse sentido e procurar um percurso alternativo permitido',
    legalRef: 'Art. 142.º e Sinal C1 · Código de Estrada',
    photoKey: 'redlight',
    wrongMeanings: [
      'Trânsito proibido em ambos os sentidos para automóveis ligeiros',
      'Estacionamento permitido apenas por 15 minutos',
      'Via reservada exclusivamente a transporte de mercadorias',
    ],
    wrongActions: [
      'Entrar em marcha-atrás até ao primeiro estacionamento disponível',
      'Avançar com as luzes de perigo ligadas em deslocação rápida',
      'Entrar apenas fora das horas de ponta urbanas',
    ],
  },
  {
    spec: { code: 'C13', shape: 'circle_red', symbol: '60', title: 'Velocidade Máxima 60 km/h' },
    meaning: 'Proibição de exceder a velocidade instantânea de 60 km/h a partir do sinal',
    mandatoryAction: 'Adequar a velocidade para nunca ultrapassar 60 km/h até ao sinal de fim de proibição ou próximo cruzamento',
    legalRef: 'Art. 27.º e Sinal C13 · Código de Estrada',
    photoKey: 'speed',
    wrongMeanings: [
      'Velocidade mínima obrigatória de 60 km/h na faixa da esquerda',
      'Velocidade recomendada apenas em dias de chuva ou cacimbo',
      'Distância mínima de 60 metros obrigatória entre veículos ligeiros',
    ],
    wrongActions: [
      'Manter pelo menos 60 km/h para não embaraçar a circulação rodoviária',
      'Aplicar o limite apenas a veículos pesados de mercadorias',
      'Ultrapassar os 60 km/h sempre que estiver a efetuar uma ultrapassagem',
    ],
  },
  {
    spec: { code: 'C14a', shape: 'circle_red', symbol: '🚗⤢', title: 'Proibição de Ultrapassar' },
    meaning: 'Proibição de ultrapassar quaisquer veículos automóveis, exceto motociclos de duas rodas sem carro lateral',
    mandatoryAction: 'Permanecer na fila de trânsito atrás do veículo precedente sem invadir a faixa contrária',
    legalRef: 'Art. 38.º e Sinal C14a · Código de Estrada',
    photoKey: 'highway',
    wrongMeanings: [
      'Proibição exclusiva de ultrapassar veículos pesados de passageiros',
      'Proibição de mudança de direção à esquerda no próximo cruzamento',
      'Início de via reservada com duas faixas no mesmo sentido',
    ],
    wrongActions: [
      'Ultrapassar normalmente caso a linha longitudinal seja tracejada mais à frente',
      'Sinalizar com buzina e passar pelo lado direito da berma',
      'Ultrapassar qualquer automóvel desde que seja abaixo de 80 km/h',
    ],
  },
  {
    spec: { code: 'C15', shape: 'circle_red', symbol: '⊗', title: 'Estacionamento Proibido' },
    meaning: 'Proibição de estacionar no lado da faixa de rodagem onde o sinal está colocado',
    mandatoryAction: 'Permitida apenas a paragem breve para entrada/saída de passageiros ou carga rápida sem abandonar o veículo',
    legalRef: 'Art. 49.º e Sinal C15 · Código de Estrada',
    photoKey: 'parking',
    wrongMeanings: [
      'Proibição absoluta tanto de parar como de estacionar em qualquer circunstância',
      'Zona de estacionamento gratuito por um período máximo de 2 horas',
      'Paragem reservada exclusivamente a motociclos e velocípedes',
    ],
    wrongActions: [
      'Deixar a viatura estacionada por 30 minutos com os quatro piscas ligados',
      'Subir totalmente o passeio para não ocupar a faixa de rodagem',
      'Estacionar desde que permaneça um acompanhante no banco traseiro',
    ],
  },
  {
    spec: { code: 'C16', shape: 'circle_red', symbol: '✕', title: 'Paragem e Estacionamento Proibidos' },
    meaning: 'Proibição simultânea de parar e de estacionar no lado da via onde o sinal se encontra',
    mandatoryAction: 'Continuar a marcha sem imobilizar a viatura junto à berma, mesmo para embarque rápido',
    legalRef: 'Art. 49.º e Sinal C16 · Código de Estrada',
    photoKey: 'parking',
    wrongMeanings: [
      'Proibição apenas de estacionar por mais de 10 minutos seguidos',
      'Cruzamento perigoso com prioridade à direita',
      'Proibição de inversão de marcha no troço seguinte',
    ],
    wrongActions: [
      'Parar brevemente durante 2 minutos para descarregar bagagens',
      'Estacionar apenas após as 20h00 durante o período noturno',
      'Aguardar com o motor ligado junto ao lancil até chegar um passageiro',
    ],
  },
  {
    spec: { code: 'D4', shape: 'circle_blue', symbol: '↻', title: 'Rotunda Obrigatória' },
    meaning: 'Obrigação de contornar a placa central no sentido indicado pelas setas da rotunda',
    mandatoryAction: 'Ceder passagem a quem já circula no anel da rotunda e contornar pela direita no sentido anti-horário',
    legalRef: 'Art. 14.º-A e Sinal D4 · Código de Estrada',
    photoKey: 'roundabout',
    wrongMeanings: [
      'Inversão de marcha proibida na próxima intersecção urbana',
      'Fim de obrigação de circular na via da direita',
      'Aviso de pavimento escorregadio com curvas sucessivas',
    ],
    wrongActions: [
      'Entrar na rotunda pelo lado esquerdo caso pretenda virar na primeira saída',
      'Exigir prioridade sobre quem já se encontra dentro da rotunda por vir da direita',
      'Circular sem sinalizar as mudanças de via nem a saída pretendida',
    ],
  },
  {
    spec: { code: 'A16a', shape: 'triangle_red', symbol: '🚶', title: 'Passagem para Peões' },
    meaning: 'Perigo devido à proximidade de uma passadeira frequentemente utilizada por peões',
    mandatoryAction: 'Moderar especialmente a velocidade e ceder passagem aos peões que iniciaram ou vão iniciar a travessia',
    legalRef: 'Art. 103.º e Sinal A16a · Código de Estrada',
    photoKey: 'parking',
    wrongMeanings: [
      'Zona pedonal onde é totalmente proibido o trânsito de automóveis',
      'Obrigação de os peões aguardarem pela luz verde em todas as vias',
      'Início de via reservada exclusivamente a transportes coletivos',
    ],
    wrongActions: [
      'Manter a velocidade e acionar a buzina para o peão aguardar no passeio',
      'Ultrapassar o veículo da frente que abrandou junto à passadeira',
      'Parar o veículo sobre as faixas brancas da passadeira enquanto aguarda',
    ],
  },
  {
    spec: { code: 'A25', shape: 'triangle_red', symbol: '🚦', title: 'Sinalização Luminosa' },
    meaning: 'Aproximação de cruzamento ou passagem regulada por semáforos',
    mandatoryAction: 'Aumentar a atenção, preparar eventual travagem segura e respeitar a indicação luminosa',
    legalRef: 'Art. 7.º e Sinal A25 · Código de Estrada',
    photoKey: 'redlight',
    wrongMeanings: [
      'Semáforo temporariamente avariado com prioridade à esquerda',
      'Cruzamento sem visibilidade onde vigora velocidade mínima de 50 km/h',
      'Entrada em túnel com iluminação artificial obrigatória',
    ],
    wrongActions: [
      'Acelerar na luz amarela constante mesmo podendo parar com segurança',
      'Ignorar o semáforo após a meia-noite se não houver outros carros',
      'Avançar com a luz vermelha quando pretender virar à direita',
    ],
  },
  {
    spec: { code: 'A1a', shape: 'triangle_red', symbol: '↪', title: 'Curva Perigosa à Direita' },
    meaning: 'Perigo devido à aproximação de curva pronunciada para a direita com visibilidade reduzida',
    mandatoryAction: 'Reduzir a velocidade antes da entrada da curva e manter o veículo estritamente na sua faixa',
    legalRef: 'Art. 24.º e Sinal A1a · Código de Estrada',
    photoKey: 'highway',
    wrongMeanings: [
      'Obrigação de virar obrigatoriamente à direita na próxima rua',
      'Saída recomendada para parque de estacionamento lateral',
      'Fim de curva perigosa e início de reta com prioridade',
    ],
    wrongActions: [
      'Travar bruscamente apenas no meio da curva e cortar o eixo da via',
      'Iniciar uma ultrapassagem mesmo sem ver a saída da curva',
      'Desengatar a caixa de velocidades para economizar combustível na curva',
    ],
  },
  {
    spec: { code: 'A7a', shape: 'triangle_red', symbol: '⛐', title: 'Pavimento Escorregadio' },
    meaning: 'Aproximação de troço de via onde o pavimento pode tornar-se escorregadio por chuva, óleo ou gravilha',
    mandatoryAction: 'Reduzir a velocidade, evitar travagens ou guinadas bruscas e aumentar a distância de segurança',
    legalRef: 'Art. 24.º e Sinal A7a · Código de Estrada',
    photoKey: 'rain',
    wrongMeanings: [
      'Proibição de circular sem correntes metálicas nos pneus motrizes',
      'Aproximação de ponte móvel sobre curso de água',
      'Troço com lombas consecutivas para redução de velocidade',
    ],
    wrongActions: [
      'Aproximar-se do veículo da frente para aproveitar o rasto dos pneus',
      'Travar a fundo caso sinta perda momentânea de aderência nas rodas',
      'Acelerar rapidamente em curva para corrigir eventual derrapagem',
    ],
  },
  {
    spec: { code: 'B3', shape: 'diamond_yellow', symbol: '◇', title: 'Via com Prioridade' },
    meaning: 'Indica que os condutores que circulam nesta via têm prioridade nos sucessivos cruzamentos e entroncamentos',
    mandatoryAction: 'Manter atenção defensiva nos cruzamentos, sabendo que as vias transversais têm obrigação de ceder passagem',
    legalRef: 'Art. 29.º e Sinal B3 · Código de Estrada',
    photoKey: 'highway',
    wrongMeanings: [
      'Aviso de proximidade de portagem ou área de serviço obrigatória',
      'Obrigação de ceder passagem a todos os veículos vindos da direita',
      'Zona de velocidade limitada a 30 km/h por obras na faixa',
    ],
    wrongActions: [
      'Ignorar peões nas passadeiras por circular numa via com prioridade',
      'Bloquear ambulâncias em marcha de urgência por ter sinal B3',
      'Ultrapassar em cruzamentos de uma única via sem sinalização de controlo',
    ],
  },
  {
    spec: { code: 'C2', shape: 'circle_red', symbol: '○', title: 'Trânsito Proibido' },
    meaning: 'Proibição de trânsito em ambos os sentidos para qualquer veículo a partir do local do sinal',
    mandatoryAction: 'Não prosseguir na via em nenhum sentido, respeitando eventual placa adicional de exceção a moradores',
    legalRef: 'Art. 142.º e Sinal C2 · Código de Estrada',
    photoKey: 'stop_check',
    wrongMeanings: [
      'Proibição de circulação exclusiva para motociclos sem capacete',
      'Sentido obrigatório de circulação em frente',
      'Via reservada ao estacionamento de veículos oficiais',
    ],
    wrongActions: [
      'Entrar na via durante a noite se não houver barreira física',
      'Circular pela berma oposta por menos de 100 metros',
      'Aceder para inversão de marcha sem autorização',
    ],
  },
  {
    spec: { code: 'D1a', shape: 'circle_blue', symbol: '↑', title: 'Sentido Obrigatório em Frente' },
    meaning: 'Obrigação de seguir unicamente na direção indicada pela seta sem virar à esquerda ou à direita',
    mandatoryAction: 'Prosseguir apenas em frente na próxima intersecção ou troço sinalizado',
    legalRef: 'Art. 21.º e Sinal D1a · Código de Estrada',
    photoKey: 'roundabout',
    wrongMeanings: [
      'Via de sentido único onde se pode virar à esquerda livremente',
      'Indicação facultativa de itinerário turístico para o centro urbano',
      'Prioridade absoluta sobre os veículos da via transversal',
    ],
    wrongActions: [
      'Virar à direita caso a rua lateral não tenha sinal de sentido proibido',
      'Efetuar inversão de marcha logo após o sinal azul',
      'Usar o sinal como autorização para exceder o limite urbano de 60 km/h',
    ],
  },
  {
    spec: { code: 'C11a', shape: 'circle_red', symbol: '↰✕', title: 'Proibição de Virar à Esquerda' },
    meaning: 'Proibição de mudar de direção para a esquerda na próxima intersecção',
    mandatoryAction: 'Seguir em frente ou virar à direita conforme a configuração permitida da via',
    legalRef: 'Art. 44.º e Sinal C11a · Código de Estrada',
    photoKey: 'redlight',
    wrongMeanings: [
      'Obrigação de contornar o quarteirão exclusivamente pela esquerda',
      'Proibição de ultrapassar pela esquerda em vias com duas faixas',
      'Aviso de aproximação de estrada sem saída à direita',
    ],
    wrongActions: [
      'Virar à esquerda rapidamente se não vier nenhum veículo em sentido contrário',
      'Efetuar inversão de marcha no mesmo cruzamento',
      'Atravessar a linha contínua para entrar numa garagem à esquerda',
    ],
  },
  {
    spec: { code: 'A17', shape: 'triangle_red', symbol: '👧', title: 'Crianças' },
    meaning: 'Perigo pela proximidade de local frequentado por crianças, como escolas, parques ou creches',
    mandatoryAction: 'Diminuir substancialmente a velocidade e redobrar a vigilância junto de passeios e viaturas estacionadas',
    legalRef: 'Art. 24.º e Sinal A17 · Código de Estrada',
    photoKey: 'parking',
    wrongMeanings: [
      'Proibição de circulação de transporte escolar na área',
      'Passagem exclusiva de peões sem prioridade sobre automóveis',
      'Parque de diversões com estacionamento obrigatório pago',
    ],
    wrongActions: [
      'Circular a 70 km/h fora do horário de saída das aulas',
      'Estacionar em segunda fila em frente ao portão escolar',
      'Acelerar junto aos passeios para desimpedir rapidamente a via',
    ],
  },
  {
    spec: { code: 'A24', shape: 'triangle_red', symbol: '⇄', title: 'Trânsito nos Dois Sentidos' },
    meaning: 'Aviso de que a via passa a ter circulação em ambos os sentidos após um troço de sentido único',
    mandatoryAction: 'Circular o mais próximo possível da berma direita e não ocupar a metade esquerda da faixa',
    legalRef: 'Art. 13.º e Sinal A24 · Código de Estrada',
    photoKey: 'highway',
    wrongMeanings: [
      'Duas faixas de trânsito disponíveis no mesmo sentido de marcha',
      'Permissão de ultrapassagem pelo lado direito em qualquer via',
      'Início de via reservada a veículos pesados articulados',
    ],
    wrongActions: [
      'Manter a condução na faixa esquerda habitual de sentido único',
      'Realizar ultrapassagens em cima de lombas sem visibilidade',
      'Circular ao centro da estrada quando não há marcação horizontal',
    ],
  },
];

const SIGN_CONTEXTS = [
  'numa avenida urbana movimentada de Luanda durante a hora de ponta',
  'na aproximação a uma zona escolar com elevada circulação pedonal',
  'num troço da Estrada Nacional fora de localidade',
  'durante chuva moderada com pavimento húmido e reflexos',
  'no período noturno em via com iluminação pública reduzida',
  'ao aproximar-se de um entroncamento urbano sem semáforos',
  'na condução em zona comercial com paragens frequentes de táxis',
  'numa descida acentuada fora das localidades',
  'em condições de cacimbo matinal com visibilidade inferior a 100 m',
  'na entrada de um bairro residencial com passadeiras marcadas',
  'num viaduto urbano com duas faixas de rodagem estreitas',
  'ao circular numa via principal com intenso movimento misto',
  'junto a um posto de fiscalização rodoviária sinalizado',
  'ao aproximar-se de uma rotunda urbana com três saídas',
  'em estrada regional com bermas irregulares',
];

const VEHICLE_ACTORS = [
  'um automóvel ligeiro de passageiros',
  'um veículo ligeiro de mercadorias',
  'um motociclo com passageiro',
  'uma viatura pesada de mercadorias',
  'um autocarro de transporte coletivo urbano',
  'um automóvel ligeiro com reboque leve',
];

const SIGN_ANGLES = [
  {
    key: 'meaning',
    difficulty: 'Fácil' as const,
    ask: (s: SignTemplate, ctx: string, actor: string) =>
      `Ao conduzir ${actor} ${ctx}, encontra o sinal ${s.spec.code} (${s.spec.title}). Qual é o seu significado legal exato?`,
  },
  {
    key: 'action',
    difficulty: 'Média' as const,
    ask: (s: SignTemplate, ctx: string, actor: string) =>
      `Perante o sinal ${s.spec.code} (${s.spec.title}) ${ctx}, que procedimento imediato deve adotar quem conduz ${actor}?`,
  },
  {
    key: 'compliance',
    difficulty: 'Difícil' as const,
    ask: (s: SignTemplate, ctx: string, actor: string) =>
      `Num exame teórico de condução, ao avistar o sinal ${s.spec.code} ${ctx} ao volante de ${actor}, qual a conduta legalmente correta?`,
  },
];

function buildSignQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 18 signs × 15 contexts × 6 actors × 3 angles × 11 sub = 53,460 (cycle cleanly inside 54,000)
  const signIdx = localIdx % SIGN_TEMPLATES.length;
  const ctxIdx = Math.floor(localIdx / SIGN_TEMPLATES.length) % SIGN_CONTEXTS.length;
  const actorIdx =
    Math.floor(localIdx / (SIGN_TEMPLATES.length * SIGN_CONTEXTS.length)) %
    VEHICLE_ACTORS.length;
  const angleIdx =
    Math.floor(
      localIdx /
        (SIGN_TEMPLATES.length * SIGN_CONTEXTS.length * VEHICLE_ACTORS.length)
    ) % SIGN_ANGLES.length;
  const variant = Math.floor(
    localIdx /
      (SIGN_TEMPLATES.length *
        SIGN_CONTEXTS.length *
        VEHICLE_ACTORS.length *
        SIGN_ANGLES.length)
  );

  const sign = SIGN_TEMPLATES[signIdx];
  const ctx = SIGN_CONTEXTS[ctxIdx];
  const actor = VEHICLE_ACTORS[actorIdx];
  const angle = SIGN_ANGLES[angleIdx];

  const isMeaning = angle.key === 'meaning';
  const correct = isMeaning ? sign.meaning : sign.mandatoryAction;
  const wrongs = isMeaning ? sign.wrongMeanings : sign.wrongActions;
  const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);

  const variantTag =
    variant > 0 ? ` (Cenário de avaliação #${variant + 1})` : '';

  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'sinalizacao',
    categoryLabel: EXAM_CATEGORY_LABELS.sinalizacao,
    difficulty: angle.difficulty,
    legalRef: sign.legalRef,
    photoKey: sign.photoKey,
    signSpec: sign.spec,
    prompt: `${angle.ask(sign, ctx, actor)}${variantTag}`,
    options,
    correctIndex,
    explanation: `O sinal ${sign.spec.code} (${sign.spec.title}) significa: ${sign.meaning}. Regra obrigatória: ${sign.mandatoryAction}. Base legal: ${sign.legalRef}.`,
  };
}

// ---------------------------------------------------------------------------
// Family 1: Prioridades, Cruzamentos & Rotundas
// ---------------------------------------------------------------------------

interface PriorityScenario {
  title: string;
  legalRef: string;
  photoKey: ExamPhotoKey;
  prompt: (actor: string, other: string, cond: string) => string;
  correct: string;
  wrongs: [string, string, string];
  explanation: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil';
}

const PRIORITY_SCENARIOS: PriorityScenario[] = [
  {
    title: 'Regra Geral da Direita',
    legalRef: 'Art. 30.º · Código de Estrada',
    photoKey: 'roundabout',
    difficulty: 'Fácil',
    prompt: (actor, other, cond) =>
      `Num cruzamento urbano sem sinalização nem agente regulador (${cond}), ${actor} aproxima-se em simultâneo com ${other} vindo pela sua direita. Quem tem prioridade de passagem?`,
    correct:
      'Tem prioridade o condutor que se apresenta pela direita, devendo o veículo à esquerda ceder a passagem',
    wrongs: [
      'Tem prioridade o veículo mais pesado ou de maior dimensão independentemente do lado',
      'Avança primeiro quem chegar mais próximo do eixo central e acionar a buzina',
      'Tem prioridade absoluta quem se apresenta pelo lado esquerdo do cruzamento',
    ],
    explanation:
      'Nos cruzamentos e entroncamentos sem sinalização em contrário, vigora a regra geral de prioridade à direita (Art. 30.º CE).',
  },
  {
    title: 'Entrada em Rotunda',
    legalRef: 'Art. 14.º-A e Art. 31.º · Código de Estrada',
    photoKey: 'roundabout',
    difficulty: 'Fácil',
    prompt: (actor, other, cond) =>
      `Ao aproximar-se de uma rotunda com ${actor} (${cond}), verifica que ${other} já se encontra a circular dentro do anel da rotunda. Como deve proceder?`,
    correct:
      'Ceder passagem ao veículo que já circula na rotunda, entrando apenas quando houver intervalo seguro',
    wrongs: [
      'Entrar imediatamente pois quem se aproxima pela direita tem sempre prioridade',
      'Sinalizar com luzes de perigo e forçar a entrada pela faixa interior',
      'Parar no meio do anel da rotunda para aguardar passagem livre',
    ],
    explanation:
      'Quem entra numa rotunda deve sempre ceder passagem aos veículos que nela já circulam (Art. 31.º CE).',
  },
  {
    title: 'Veículo em Marcha de Urgência',
    legalRef: 'Art. 64.º · Código de Estrada',
    photoKey: 'stop_check',
    difficulty: 'Fácil',
    prompt: (actor, _other, cond) =>
      `Enquanto conduz ${actor} (${cond}), aproxima-se atrás uma ambulância ou viatura policial com avisadores sonoros e luminosos de urgência ligados. Qual é a obrigação legal?`,
    correct:
      'Desimpedir a via encostando o mais possível à direita e parar se necessário para facilitar a passagem',
    wrongs: [
      'Acelerar acima do limite de velocidade na mesma faixa para não atrasar a ambulância',
      'Manter a marcha normal caso esteja a circular numa via com sinal de prioridade B3',
      'Aproveitar o corredor aberto atrás da ambulância para ultrapassar outros carros',
    ],
    explanation:
      'Todos os condutores devem ceder passagem aos veículos que circulam em missão de urgência assinalada, encostando e imobilizando se necessário (Art. 64.º CE).',
  },
  {
    title: 'Saída de Caminho Particular ou Garagem',
    legalRef: 'Art. 31.º n.º 1 · Código de Estrada',
    photoKey: 'parking',
    difficulty: 'Média',
    prompt: (_actor, other, cond) =>
      `Um condutor sai de uma garagem ou caminho particular (${cond}) para entrar numa via pública por onde circula ${other}. Quem goza de prioridade?`,
    correct:
      'Tem prioridade o veículo que já circula na via pública, devendo quem sai da propriedade particular ceder passagem',
    wrongs: [
      'Tem prioridade quem sai do caminho particular se virar apenas à direita',
      'Vigora a regra da direita, podendo sair primeiro se estiver à direita do outro carro',
      'Basta fazer sinal de pisca por 3 segundos para adquirir prioridade na entrada',
    ],
    explanation:
      'O condutor que sai de um parque de estacionamento, posto de combustível, garagem ou caminho particular deve ceder passagem a todos os veículos e peões na via pública.',
  },
  {
    title: 'Cruzamento com Semáforo e Agente Regulador',
    legalRef: 'Art. 7.º · Hierarquia da Sinalização',
    photoKey: 'redlight',
    difficulty: 'Média',
    prompt: (actor, _other, cond) =>
      `Ao chegar a um cruzamento com ${actor} (${cond}), o semáforo exibe luz verde, mas o agente da Polícia de Trânsito faz sinal gestual de paragem. A que indicação deve obedecer?`,
    correct:
      'Às ordens do agente regulador de trânsito, que prevalecem sobre os semáforos e sinais verticais',
    wrongs: [
      'À luz verde do semáforo, pois a sinalização luminosa sobrepõe-se aos gestos',
      'Ao sinal vertical existente antes do cruzamento',
      'À velocidade do trânsito à frente para evitar filas de espera',
    ],
    explanation:
      'Na hierarquia da sinalização (Art. 7.º CE), as ordens dos agentes reguladores do trânsito prevalecem sobre quaisquer prescrições dos semáforos, sinais ou marcas.',
  },
  {
    title: 'Cruzamento em Via Estreita com Declive',
    legalRef: 'Art. 33.º · Cruzamento de Veículos',
    photoKey: 'highway',
    difficulty: 'Difícil',
    prompt: (actor, other, cond) =>
      `Numa estrada de forte inclinação onde o cruzamento simultâneo não é possível (${cond}), ${actor} circula a subir e encontra ${other} a descer. A quem compete ceder passagem ou recuar?`,
    correct:
      'Deve ceder passagem o condutor que circula no sentido descendente, salvo se lhe for manifestamente mais difícil manobrar',
    wrongs: [
      'Deve recuar sempre o condutor que circula no sentido ascendente',
      'Tem prioridade automática o veículo que tiver ligado as luzes máximas primeiro',
      'Ambos devem desligar o motor e aguardar intervenção da DTSER',
    ],
    explanation:
      'Em vias de forte inclinação onde não seja possível o cruzamento simultâneo, deve ceder passagem quem desce (Art. 33.º CE).',
  },
  {
    title: 'Mudança de Direção à Esquerda',
    legalRef: 'Art. 44.º · Mudança de Direção',
    photoKey: 'roundabout',
    difficulty: 'Média',
    prompt: (actor, other, cond) =>
      `Num cruzamento sem semáforos (${cond}), ${actor} pretende virar à esquerda enquanto ${other} circula em sentido contrário seguindo em frente. Qual é a regra?`,
    correct:
      'Quem vira à esquerda deve ceder passagem aos veículos que circulam em sentido contrário na mesma via',
    wrongs: [
      'Quem vira à esquerda adquire prioridade por já ter ligado o indicador de mudança de direção',
      'Ambos cruzam pela frente um do outro em velocidade constante',
      'O veículo que segue em frente deve parar no meio do cruzamento para dar passagem',
    ],
    explanation:
      'Ao mudar de direção para a esquerda num cruzamento, o condutor deve ceder passagem aos veículos que se aproximam em sentido contrário (Art. 44.º CE).',
  },
  {
    title: 'Passagem de Nível Ferroviária',
    legalRef: 'Art. 67.º · Passagens de Nível',
    photoKey: 'stop_check',
    difficulty: 'Média',
    prompt: (actor, _other, cond) =>
      `Ao aproximar-se de uma passagem de nível com ${actor} (${cond}), as luzes vermelhas alternadas começam a piscar embora as cancelas ainda não tenham descido totalmente. O que deve fazer?`,
    correct:
      'Imobilizar o veículo antes da passagem de nível e aguardar a abertura completa e cessação dos sinais luminosos',
    wrongs: [
      'Atravessar rapidamente antes de a cancela descer por completo',
      'Contornar a meia-cancela caso não aviste o comboio a menos de 50 metros',
      'Parar sobre a via férrea apenas se houver trânsito bloqueado à frente',
    ],
    explanation:
      'Os sinais luminosos vermelhos ou o início do movimento das cancelas impõem paragem imediata antes da passagem de nível (Art. 67.º CE).',
  },
  {
    title: 'Posicionamento na Rotunda para 3.ª Saída',
    legalRef: 'Art. 14.º-A · Circulação em Rotundas',
    photoKey: 'roundabout',
    difficulty: 'Difícil',
    prompt: (actor, _other, cond) =>
      `Conduzindo ${actor} (${cond}), pretende entrar numa rotunda de duas ou mais vias e sair apenas na terceira saída à esquerda. Como deve posicionar-se?`,
    correct:
      'Entrar ocupando a via interior da rotunda e deslocar-se gradualmente para a via mais à direita após passar a saída anterior à pretendida, sinalizando',
    wrongs: [
      'Circular do princípio ao fim pela via exterior mais à direita para maior comodidade',
      'Atravesar diretamente da via central para a saída sem usar o pisca direito',
      'Efetuar a rotunda no sentido contrário caso o trânsito esteja intenso',
    ],
    explanation:
      'Para saídas após a primeira, o condutor deve usar as vias interiores, passando à via da direita com antecedência e sinalização após a saída anterior.',
  },
  {
    title: 'Veículo de Tração Animal ou Velocípede',
    legalRef: 'Art. 32.º · Regras Especiais de Prioridade',
    photoKey: 'highway',
    difficulty: 'Difícil',
    prompt: (actor, _other, cond) =>
      `Num cruzamento não sinalizado (${cond}), ${actor} encontra um velocípede que se apresenta pela sua direita. Quem tem prioridade de passagem?`,
    correct:
      'O velocípede tem prioridade, pois a regra da direita aplica-se igualmente entre veículos com e sem motor em cruzamentos sem sinalização',
    wrongs: [
      'O automóvel tem sempre prioridade sobre velocípedes e veículos sem motor',
      'Os velocípedes nunca gozam de prioridade fora de ciclovias pintadas',
      'Tem prioridade quem circular a maior velocidade ao aproximar-se do eixo',
    ],
    explanation:
      'O Código de Estrada equipara os velocípedes na aplicação da regra geral da direita quando não haja sinalização em contrário (Art. 32.º CE).',
  },
  {
    title: 'Cruzamento Bloqueado (Grelha Amarela / Intersecção)',
    legalRef: 'Art. 69.º · Atravessamento de Cruzamentos',
    photoKey: 'redlight',
    difficulty: 'Média',
    prompt: (actor, _other, cond) =>
      `Com sinal verde a favor de ${actor} (${cond}), percebe que a via à frente do cruzamento está congestionada e não conseguirá sair da intersecção antes de o sinal mudar. Deve avançar?`,
    correct:
      'Não. Deve aguardar antes do cruzamento para não ficar imobilizado no interior da intersecção e bloquear a via transversal',
    wrongs: [
      'Sim, porque a luz verde obriga sempre o condutor a entrar no cruzamento',
      'Sim, podendo estacionar brevemente em cima da passadeira seguinte',
      'Apenas se ligar os quatro piscas enquanto aguarda no meio do cruzamento',
    ],
    explanation:
      'Mesmo com sinal verde, é proibido entrar num cruzamento se a intensidade do trânsito impedir a sua travessia completa antes da mudança de fase.',
  },
  {
    title: 'Ultrapassagem em Entroncamento',
    legalRef: 'Art. 41.º · Ultrapassagens Proibidas',
    photoKey: 'highway',
    difficulty: 'Difícil',
    prompt: (actor, other, cond) =>
      `Ao aproximar-se de um entroncamento sem prioridade sinalizada (${cond}), o condutor de ${actor} pretende ultrapassar ${other}. Esta manobra é permitida?`,
    correct:
      'Não. É proibido ultrapassar imediatamente antes e nos cruzamentos e entroncamentos, salvo em vias com prioridade devidamente sinalizada',
    wrongs: [
      'Sim, sempre que o veículo da frente circule abaixo de 40 km/h',
      'Sim, desde que utilize o lado direito da faixa de rodagem',
      'Sim, caso o entroncamento esteja situado dentro de uma localidade',
    ],
    explanation:
      'O Art. 41.º do Código de Estrada proíbe a ultrapassagem nos cruzamentos, entroncamentos e imediatamente antes deles, salvo exceções legais expressas.',
  },
];

const PRIORITY_OTHER_VEHICLES = [
  'um automóvel ligeiro de passageiros',
  'um motociclo em marcha regular',
  'uma viatura pesada de mercadorias',
  'um táxi coletivo urbano',
  'uma carrinha de distribuição',
  'um veículo todo-o-terreno',
  'um ligeiro com atrelado',
  'uma viatura oficial sem sinais de urgência',
  'um autocarro urbano',
  'um veículo de instrução de condução',
];

const PRIORITY_CONDITIONS = [
  'em piso seco e boa visibilidade diurna',
  'durante chuva moderada ao entardecer',
  'em zona urbana de elevada densidade de tráfego',
  'com pavimento húmido e luz natural difusa',
  'no período noturno com iluminação pública ativa',
  'em via com duas faixas de circulação',
  'com marcação horizontal desgastada',
  'ao final da tarde em hora de ponta',
  'em estrada nacional de ligação interprovincial',
  'numa artéria secundária de bairro residencial',
  'durante cacimbo ligeiro matinal',
  'em interseção com passadeiras contíguas',
  'junto a paragem de transportes coletivos',
  'em troço urbano com visibilidade lateral reduzida',
  'em zona de velocidade moderada',
];

function buildPriorityQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 12 scenarios × 6 actors × 10 others × 15 conditions × 5 variants = 54,000
  const scenIdx = localIdx % PRIORITY_SCENARIOS.length;
  const actorIdx =
    Math.floor(localIdx / PRIORITY_SCENARIOS.length) % VEHICLE_ACTORS.length;
  const otherIdx =
    Math.floor(localIdx / (PRIORITY_SCENARIOS.length * VEHICLE_ACTORS.length)) %
    PRIORITY_OTHER_VEHICLES.length;
  const condIdx =
    Math.floor(
      localIdx /
        (PRIORITY_SCENARIOS.length *
          VEHICLE_ACTORS.length *
          PRIORITY_OTHER_VEHICLES.length)
    ) % PRIORITY_CONDITIONS.length;
  const variant = Math.floor(
    localIdx /
      (PRIORITY_SCENARIOS.length *
        VEHICLE_ACTORS.length *
        PRIORITY_OTHER_VEHICLES.length *
        PRIORITY_CONDITIONS.length)
  );

  const scen = PRIORITY_SCENARIOS[scenIdx];
  const actor = VEHICLE_ACTORS[actorIdx];
  const other = PRIORITY_OTHER_VEHICLES[otherIdx];
  const cond = PRIORITY_CONDITIONS[condIdx];

  const { options, correctIndex } = buildShuffledOptions(
    scen.correct,
    scen.wrongs,
    id
  );
  const variantTag = variant > 0 ? ` [Caso prático ${variant + 1}]` : '';

  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'prioridades',
    categoryLabel: EXAM_CATEGORY_LABELS.prioridades,
    difficulty: scen.difficulty,
    legalRef: scen.legalRef,
    photoKey: scen.photoKey,
    prompt: `${scen.prompt(actor, other, cond)}${variantTag}`,
    options,
    correctIndex,
    explanation: `${scen.explanation} (${scen.legalRef}).`,
  };
}

// ---------------------------------------------------------------------------
// Family 2: Velocidade, Distância de Segurança & Travagem
// ---------------------------------------------------------------------------

interface SpeedRuleRow {
  vehicle: string;
  zone: string;
  maxSpeed: number;
  wrongSpeeds: [number, number, number];
  legalRef: string;
}

const SPEED_RULE_MATRIX: SpeedRuleRow[] = [
  {
    vehicle: 'um automóvel ligeiro de passageiros sem reboque',
    zone: 'dentro das localidades (sem sinalização específica em contrário)',
    maxSpeed: 60,
    wrongSpeeds: [40, 80, 90],
    legalRef: 'Art. 27.º · Código de Estrada (Limites Gerais)',
  },
  {
    vehicle: 'um automóvel ligeiro de passageiros sem reboque',
    zone: 'fora das localidades em estradas comuns',
    maxSpeed: 90,
    wrongSpeeds: [60, 110, 120],
    legalRef: 'Art. 27.º · Código de Estrada (Limites Gerais)',
  },
  {
    vehicle: 'um automóvel ligeiro de passageiros sem reboque',
    zone: 'em autoestrada ou via equiparada sem sinalização inferior',
    maxSpeed: 120,
    wrongSpeeds: [90, 100, 140],
    legalRef: 'Art. 27.º · Código de Estrada (Autoestradas)',
  },
  {
    vehicle: 'um automóvel ligeiro de mercadorias sem reboque',
    zone: 'fora das localidades em via simples',
    maxSpeed: 80,
    wrongSpeeds: [60, 100, 120],
    legalRef: 'Art. 27.º · Código de Estrada (Mercadorias)',
  },
  {
    vehicle: 'um automóvel pesado de mercadorias',
    zone: 'dentro das localidades',
    maxSpeed: 50,
    wrongSpeeds: [60, 70, 80],
    legalRef: 'Art. 27.º · Código de Estrada (Pesados)',
  },
  {
    vehicle: 'um automóvel pesado de mercadorias',
    zone: 'fora das localidades',
    maxSpeed: 70,
    wrongSpeeds: [50, 90, 110],
    legalRef: 'Art. 27.º · Código de Estrada (Pesados)',
  },
  {
    vehicle: 'um automóvel pesado de passageiros (autocarro)',
    zone: 'fora das localidades em estradas nacionais',
    maxSpeed: 80,
    wrongSpeeds: [50, 100, 120],
    legalRef: 'Art. 27.º · Código de Estrada (Transporte Coletivo)',
  },
  {
    vehicle: 'um automóvel ligeiro com reboque',
    zone: 'fora das localidades',
    maxSpeed: 70,
    wrongSpeeds: [50, 90, 110],
    legalRef: 'Art. 27.º · Código de Estrada (Conjuntos)',
  },
  {
    vehicle: 'um ciclomotor ou quadriciclo ligeiro',
    zone: 'em qualquer via pública onde seja permitida a circulação',
    maxSpeed: 45,
    wrongSpeeds: [60, 70, 80],
    legalRef: 'Art. 27.º e Art. 107.º · Código de Estrada',
  },
  {
    vehicle: 'um trator agrícola sem reboque',
    zone: 'na via pública',
    maxSpeed: 40,
    wrongSpeeds: [60, 75, 90],
    legalRef: 'Art. 27.º · Código de Estrada (Máquinas Agrícolas)',
  },
];

const BRAKING_CONDITIONS = [
  {
    label: 'em asfalto seco com pneus em bom estado',
    advice: 'A distância de paragem resulta da soma da distância de reação com a distância de travagem',
    extra: 'em condições normais, um tempo de reação médio de 1 segundo percorre cerca de 17 m a 60 km/h',
  },
  {
    label: 'sobre pavimento molhado durante chuva intensa',
    advice: 'A distância de travagem pode praticamente duplicar face ao piso seco devido à redução de atrito',
    extra: 'existe risco acrescido de aquaplanagem se o piso tiver lençóis de água ou sulcos gastos',
  },
  {
    label: 'com nevoeiro ou cacimbo cerrado que reduz a visibilidade para 40 metros',
    advice: 'O condutor nunca pode circular a uma velocidade que o impeça de parar no espaço visível e livre à sua frente',
    extra: 'deve acender luzes de cruzamento ou nevoeiro e duplicar a distância de segurança',
  },
  {
    label: 'com carga completa ou lotação máxima de passageiros',
    advice: 'O aumento de massa total do veículo aumenta a energia cinética e exige maior distância para imobilização',
    extra: 'travões e pressão dos pneus devem estar ajustados à carga máxima declarada',
  },
  {
    label: 'em estrada de gravilha ou terra batida com aderência reduzida',
    advice: 'A aderência irregular prolonga significativamente a travagem e favorece o bloqueio das rodas',
    extra: 'travagens progressivas e redução prévia com a caixa evitam derrapagens',
  },
  {
    label: 'ao circular durante a noite com luzes de cruzamento (médios)',
    advice: 'A velocidade deve permitir imobilizar o veículo dentro da zona iluminada pelos médios (~30 a 40 m)',
    extra: 'circulações rápidas com alcance reduzido dos médios impedem reação atempada a obstáculos',
  },
];

const SPEED_SCENARIO_VARIANTS = [
  'limit_exact',
  'distance_rule',
  'reaction_fatigue',
  'excess_definition',
  'aquaplaning',
  'minimum_tread',
  'moderate_rule',
  'two_second_rule',
  'rain_double',
];

function buildSpeedQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 10 rows × 6 conditions × 9 question modes × 100 sub-contexts = 54,000
  const rowIdx = localIdx % SPEED_RULE_MATRIX.length;
  const condIdx =
    Math.floor(localIdx / SPEED_RULE_MATRIX.length) % BRAKING_CONDITIONS.length;
  const modeIdx =
    Math.floor(
      localIdx / (SPEED_RULE_MATRIX.length * BRAKING_CONDITIONS.length)
    ) % SPEED_SCENARIO_VARIANTS.length;
  const subIdx = Math.floor(
    localIdx /
      (SPEED_RULE_MATRIX.length *
        BRAKING_CONDITIONS.length *
        SPEED_SCENARIO_VARIANTS.length)
  );

  const row = SPEED_RULE_MATRIX[rowIdx];
  const cond = BRAKING_CONDITIONS[condIdx];
  const mode = SPEED_SCENARIO_VARIANTS[modeIdx];
  const refSpeed = 50 + (subIdx % 6) * 10; // 50, 60, 70, 80, 90, 100 km/h
  const contextNum = Math.floor(subIdx / 6);
  const suffix = contextNum > 0 ? ` (Simulação #${contextNum + 1})` : '';

  if (mode === 'limit_exact') {
    const correct = `${row.maxSpeed} km/h`;
    const wrongs = row.wrongSpeeds.map((s) => `${s} km/h`);
    const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
    return {
      id,
      displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
      category: 'velocidade',
      categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
      difficulty: 'Fácil',
      legalRef: row.legalRef,
      photoKey: 'speed',
      prompt: `Qual é o limite máximo geral de velocidade permitido para ${row.vehicle} ao circular ${row.zone}, considerando tráfego regular${suffix}?`,
      options,
      correctIndex,
      explanation: `Para ${row.vehicle} ${row.zone}, o limite máximo geral legal é de ${row.maxSpeed} km/h (${row.legalRef}).`,
    };
  }

  if (mode === 'distance_rule' || mode === 'two_second_rule') {
    const correct =
      'Manter uma distância de segurança que permita parar sem colidir caso o veículo da frente trave bruscamente (regra mínima de 2 segundos em seco ou 4 segundos à chuva)';
    const wrongs = [
      'Circular a menos de 2 metros do para-choques traseiro para evitar que outros carros se interponham',
      'Fixar sempre exatamente 5 metros de distância independentemente da velocidade de circulação',
      'Reduzir a distância de seguimento em piso molhado para aproveitar o escoamento do carro da frente',
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
    return {
      id,
      displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
      category: 'velocidade',
      categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
      difficulty: 'Média',
      legalRef: 'Art. 18.º · Distância entre Veículos',
      photoKey: 'rain',
      prompt: `Ao circular a ${refSpeed} km/h com ${row.vehicle} ${cond.label}, que regra deve respeitar relativamente ao veículo que segue à sua frente${suffix}?`,
      options,
      correctIndex,
      explanation: `${cond.advice}. O Art. 18.º CE obriga a guardar distância suficiente para evitar acidentes em qualquer paragem súbita.`,
    };
  }

  if (mode === 'reaction_fatigue') {
    const correct =
      'Aumenta significativamente o tempo e a distância de reação antes mesmo de o pé tocar no pedal do travão';
    const wrongs = [
      'Diminui a distância de travagem porque o condutor pressiona o travão mais lentamente',
      'Afeta apenas a distância de travagem mecânica dos discos e pastilhas',
      'Não altera a distância total de paragem se os pneus forem novos',
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
    return {
      id,
      displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
      category: 'velocidade',
      categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
      difficulty: 'Média',
      legalRef: 'Art. 24.º · Princípios Gerais da Condução',
      photoKey: 'night',
      prompt: `Conduzindo ${row.vehicle} a ${refSpeed} km/h ${cond.label}, qual é o efeito da fadiga, sono ou uso do telemóvel sobre a paragem de emergência${suffix}?`,
      options,
      correctIndex,
      explanation: `Fadiga, álcool ou distração prolongam o tempo de reação (habitualmente ~0,75 a 1s para mais de 2s), aumentando drasticamente a distância percorrida antes da travagem.`,
    };
  }

  if (mode === 'minimum_tread') {
    const correct = '1,6 milímetros em toda a banda de rolamento';
    const wrongs = [
      '0,5 milímetros apenas no centro do pneu',
      '3,5 milímetros obrigatórios exclusivamente para automóveis ligeiros',
      'Não existe limite legal desde que não haja furos visíveis',
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
    return {
      id,
      displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
      category: 'velocidade',
      categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
      difficulty: 'Média',
      legalRef: 'Regulamento Técnico de Pneus e Segurança',
      photoKey: 'rain',
      prompt: `Para evitar aquaplanagem e perda de travagem em ${row.vehicle} ao circular a ${refSpeed} km/h ${cond.label}, qual é a profundidade mínima legal dos sulcos dos pneus${suffix}?`,
      options,
      correctIndex,
      explanation: `Os sulcos principais dos pneus de automóveis ligeiros devem ter profundidade igual ou superior a 1,6 mm para escoamento de água e aderência.`,
    };
  }

  if (mode === 'aquaplaning' || mode === 'rain_double') {
    const correct =
      'Levantar o pé do acelerador suavemente, segurar firme o volante em linha reta e evitar travagens ou viragens bruscas até recuperar aderência';
    const wrongs = [
      'Puxar imediatamente o travão de mão com força para imobilizar o eixo traseiro',
      'Acelerar a fundo e virar rapidamente o volante para o lado da berma',
      'Desligar a ignição com o veículo em andamento para reduzir a rotação',
    ];
    const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
    return {
      id,
      displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
      category: 'velocidade',
      categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
      difficulty: 'Difícil',
      legalRef: 'Art. 24.º e Segurança Rodoviária',
      photoKey: 'rain',
      prompt: `Ao conduzir ${row.vehicle} a ${refSpeed} km/h ${cond.label}, sente a direção ficar leve por fenómeno de aquaplanagem. Como deve reagir${suffix}?`,
      options,
      correctIndex,
      explanation: `Na aquaplanagem, os pneus perdem contacto com o asfalto sobre uma película de água. Desacelerar suavemente sem travar bruscamente permite restabelecer a aderência.`,
    };
  }

  // excess_definition or moderate_rule
  const correct =
    'A velocidade a que o veículo não consegue parar no espaço livre e visível à sua frente ou põe em perigo os restantes utentes, mesmo abaixo do limite numérico do sinal';
  const wrongs = [
    'Circular exatamente a 5 km/h abaixo do limite máximo indicado na placa',
    'Exclusivamente quando um radar policial regista mais de 130 km/h em autoestrada',
    'Circular apenas em autoestradas durante o período diurno',
  ];
  const { options, correctIndex } = buildShuffledOptions(correct, wrongs, id);
  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'velocidade',
    categoryLabel: EXAM_CATEGORY_LABELS.velocidade,
    difficulty: 'Difícil',
    legalRef: 'Art. 24.º · Velocidade Excessiva',
    photoKey: 'speed',
    prompt: `De acordo com o Código de Estrada ao conduzir ${row.vehicle} ${cond.label}, o que caracteriza a «velocidade excessiva»${suffix}?`,
    options,
    correctIndex,
    explanation: `O Art. 24.º distingue excesso de velocidade (ultrapassar o limite legal) de velocidade excessiva (não adequar a marcha às condições da via, trânsito, carga ou visibilidade).`,
  };
}

// ---------------------------------------------------------------------------
// Family 3: Infrações, Alcoolemia & Coimas em UCF (Angola)
// ---------------------------------------------------------------------------

interface InfractionExamRule {
  title: string;
  legalRef: string;
  photoKey: ExamPhotoKey;
  prompt: (driver: string, ctx: string) => string;
  correct: string;
  wrongs: [string, string, string];
  explanation: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil';
}

const INFRACTION_EXAM_RULES: InfractionExamRule[] = [
  {
    title: 'Taxa de Alcoolemia (Condutor Geral)',
    legalRef: 'Art. 81.º · Código de Estrada (Angola)',
    photoKey: 'stop_check',
    difficulty: 'Fácil',
    prompt: (driver, ctx) =>
      `Numa operação Stop (${ctx}), ${driver} é submetido ao teste do alcoolímetro. A partir de que taxa de álcool no sangue (TAS) se considera infração geral no Código de Estrada em Angola?`,
    correct:
      'Igual ou superior a 0,6 g/l de álcool no sangue (e ≥ 0,2 g/l para recém-encartados ou condutores profissionais)',
    wrongs: [
      'Apenas a partir de 1,5 g/l em condução noturna',
      'Somente se houver envolvimento em acidente com feridos',
      'Apenas acima de 1,0 g/l fora das localidades',
    ],
    explanation:
      'Em Angola (Art. 81.º CE), a condução sob influência do álcool verifica-se com TAS igual ou superior a 0,6 g/l (ou 0,2 g/l para condutores em regime probatório/profissional).',
  },
  {
    title: 'Uso de Telemóvel Durante a Condução',
    legalRef: 'Art. 82.º · Código de Estrada',
    photoKey: 'phone_seatbelt',
    difficulty: 'Fácil',
    prompt: (driver, ctx) =>
      `Durante a condução (${ctx}), ${driver} segura o telemóvel na mão para enviar uma mensagem enquanto aguarda num semáforo vermelho. Essa prática é legal?`,
    correct:
      'Não. É proibido manusear o telemóvel em marcha ou em paragens temporárias de trânsito (coima de 50 a 150 UCF)',
    wrongs: [
      'Sim, porque a viatura está imobilizada pelo sinal luminoso vermelho',
      'Sim, desde que a velocidade seja inferior a 20 km/h',
      'Sim, se utilizar o telemóvel com apenas uma mão mantendo a outra no volante',
    ],
    explanation:
      'O Art. 82.º CE proíbe utilizar aparelhos radiotelefónicos segurados na mão durante a condução, incluindo em paragens temporárias impostas pelo trânsito.',
  },
  {
    title: 'Pagamento de Multa em Numerário na Via',
    legalRef: 'Sistema RUPE · Código de Estrada',
    photoKey: 'stop_check',
    difficulty: 'Fácil',
    prompt: (driver, ctx) =>
      `Após ser autuado por uma transgressão leve (${ctx}), o que deve fazer ${driver} relativamente à liquidação legal da coima?`,
    correct:
      'Receber o Auto de Transgressão e liquidar a coima exclusivamente através da guia RUPE no prazo voluntário de 15 dias úteis',
    wrongs: [
      'Entregar o valor em Kwanzas diretamente em mão no local da abordagem para encerrar o auto',
      'Pagar diretamente ao agente usando transferência privada de telemóvel',
      'Ignorar o auto caso a infração não exceda 30 UCF',
    ],
    explanation:
      'Nenhuma coima rodoviária é cobrada em dinheiro vivo na via pública; todo o pagamento é feito oficialmente ao Estado através da Referência Única (RUPE).',
  },
  {
    title: 'Prazo Voluntário de Pagamento (RUPE)',
    legalRef: 'Código de Estrada · Procedimento de Liquidação',
    photoKey: 'docs_kit',
    difficulty: 'Média',
    prompt: (driver, ctx) =>
      `Quando é emitido um Auto de Transgressão com guia RUPE (${ctx}), de quantos dias úteis dispõe ${driver} para pagamento voluntário sem agravamento de custas?`,
    correct: '15 dias úteis a contar da data da notificação ou levantamento do auto',
    wrongs: [
      '48 horas corridas em qualquer situação de infração leve',
      '60 dias seguidos incluindo fins de semana e feriados',
      'Apenas até ao final do mesmo dia em que ocorreu a fiscalização',
    ],
    explanation:
      'O prazo voluntário para pagamento ou reclamação de coimas via RUPE é de 15 dias úteis após a notificação.',
  },
  {
    title: 'Falta de Cinto de Segurança',
    legalRef: 'Art. 80.º · Código de Estrada',
    photoKey: 'phone_seatbelt',
    difficulty: 'Fácil',
    prompt: (driver, ctx) =>
      `Circulando dentro da cidade a baixa velocidade (${ctx}), quem é obrigado a usar o cinto de segurança no veículo conduzido por ${driver}?`,
    correct:
      'O condutor e todos os passageiros nos lugares equipados com cinto, tanto nos bancos dianteiros como nos traseiros',
    wrongs: [
      'Apenas o condutor e o passageiro do banco dianteiro em autoestradas',
      'Somente quando a velocidade ultrapassa 60 km/h',
      'É facultativo nos bancos traseiros dentro das localidades',
    ],
    explanation:
      'O uso de cinto de segurança é obrigatório em todos os lugares que dele disponham, dentro e fora das localidades (Art. 80.º CE).',
  },
  {
    title: 'Adicional de 10% Sobre a Coima em UCF',
    legalRef: 'Lei n.º 12/96 & Decreto-Lei n.º 5/08',
    photoKey: 'docs_kit',
    difficulty: 'Difícil',
    prompt: (driver, ctx) =>
      `Ao calcular uma coima de 50 UCF com 1 UCF = 88 Kz (${ctx}), porque motivo a guia liquidada para ${driver} pode apresentar 4 840 Kz em vez de 4 400 Kz?`,
    correct:
      'Devido ao adicional legal de 10% sobre a coima base previsto para os Governos Provinciais (50 × 88 = 4 400 Kz + 10% = 4 840 Kz)',
    wrongs: [
      'Por comissão automática de 10% do terminal Multicaixa',
      'Porque cada dia de semana acrescenta 10% ao valor base da UCF',
      'Porque a UCF altera o seu valor para 96,80 Kz nos fins de semana',
    ],
    explanation:
      'Sobre o valor base da coima em UCF (1 UCF = 88 Kz) incide o adicional legal de 10% destinado às administrações/governos provinciais.',
  },
  {
    title: 'Reincidência na Mesma Infração Grave/Muito Grave',
    legalRef: 'Código de Estrada · Agravação da Coima',
    photoKey: 'redlight',
    difficulty: 'Média',
    prompt: (driver, ctx) =>
      `Se ${driver} voltar a cometer uma transgressão grave ou muito grave em regime de reincidência (${ctx}), qual é a consequência prevista na lei?`,
    correct:
      'Elevação para o dobro dos limites mínimo e máximo da coima aplicável, além de eventual inibição de conduzir',
    wrongs: [
      'Redução de 50% da coima se pagar no prazo de 15 dias úteis',
      'Conversão automática em simples advertência verbal',
      'Apreensão definitiva e imediata da carta para qualquer infração leve',
    ],
    explanation:
      'A reincidência duplica os limites mínimo e máximo da moldura legal da coima e agrava a duração da sanção acessória de inibição de conduzir.',
  },
  {
    title: 'Apreensão da Viatura por Condução Sem Carta',
    legalRef: 'Art. 119.º · Habilitação Legal',
    photoKey: 'stop_check',
    difficulty: 'Média',
    prompt: (driver, ctx) =>
      `Caso ${driver} seja intercetado a conduzir um automóvel sem nunca ter obtido Carta de Condução válida (${ctx}), que medidas aplicam-se de imediato?`,
    correct:
      'Coima elevada de 150 a 450 UCF, imobilização/apreensão imediata da viatura e proibição de prosseguir a condução',
    wrongs: [
      'Aplicação exclusiva da regra das 48 horas para apresentar a carta posteriormente',
      'Coima mínima de 15 UCF permitindo prosseguir viagem até casa',
      'Permissão de conduzir se o proprietário estiver sentado ao lado',
    ],
    explanation:
      'A regra das 48 horas só protege quem possui carta válida esquecida em casa; conduzir sem habilitação legal implica coima pesada e imobilização da viatura.',
  },
  {
    title: 'Desrespeito ao Semáforo Vermelho',
    legalRef: 'Art. 144.º · Transgressões Muito Graves',
    photoKey: 'redlight',
    difficulty: 'Média',
    prompt: (driver, ctx) =>
      `Em que escalão de gravidade se enquadra a passagem de um sinal luminoso vermelho (${ctx}) por ${driver}?`,
    correct:
      'Transgressão muito grave (100 a 300 UCF), sujeita ainda à sanção acessória de inibição de conduzir',
    wrongs: [
      'Transgressão leve (15 a 45 UCF) sem sanção acessória',
      'Falta meramente administrativa sem coima pecuniária',
      'Infração apenas punível caso provoque colisão com outro veículo',
    ],
    explanation:
      'Desrespeitar o sinal vermelho constitui transgressão muito grave no Código de Estrada, punida com coima elevada e possível inibição de conduzir.',
  },
  {
    title: 'Recusa ao Exame de Pesquisa de Álcool',
    legalRef: 'Art. 150.º · Fiscalização da Condução sob Álcool',
    photoKey: 'stop_check',
    difficulty: 'Difícil',
    prompt: (driver, ctx) =>
      `Se ${driver} recusar injustificadamente soprar no alcoolímetro ou fazer exame médico durante uma fiscalização (${ctx}), qual é o enquadramento legal?`,
    correct:
      'Fica sujeito às sanções correspondentes à condução sob influência de álcool e pode incorrer em crime de desobediência',
    wrongs: [
      'Fica automaticamente isento de qualquer autuação por falta de prova',
      'Paga apenas uma taxa simbólica de 15 UCF pelo incómodo administrativo',
      'Pode exigir fazer o teste apenas 24 horas depois na sua residência',
    ],
    explanation:
      'A recusa injustificada à realização das provas de pesquisa de álcool equipara-se legalmente à condução sob influência de álcool para efeitos sancionatórios.',
  },
];

const DRIVER_PROFILES = [
  'um condutor de automóvel ligeiro particular',
  'um condutor recém-encartado (menos de 3 anos de carta)',
  'um motorista profissional de transporte coletivo',
  'um condutor de viatura ligeira de mercadorias',
  'um motociclista em circulação urbana',
  'um condutor habitual em deslocação interprovincial',
  'um proprietário de viatura familiar',
  'um motorista de serviço de distribuição',
  'um condutor com carta de categoria B',
];

const FISCAL_CONTEXTS = [
  'no centro urbano de Luanda',
  'na saída de uma via rápida ao entardecer',
  'numa operação de rotina noturna da DTSER',
  'ao final de um feriado nacional',
  'junto a um cruzamento semafórico movimentado',
  'numa estrada nacional de ligação regional',
  'em zona comercial com fiscalização ativa',
  'durante campanha de prevenção rodoviária',
  'ao atravessar um posto de controlo provincial',
  'em zona residencial urbana',
];

function buildInfractionQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 10 rules × 9 driver profiles × 10 contexts × 60 variants = 54,000
  const ruleIdx = localIdx % INFRACTION_EXAM_RULES.length;
  const driverIdx =
    Math.floor(localIdx / INFRACTION_EXAM_RULES.length) % DRIVER_PROFILES.length;
  const ctxIdx =
    Math.floor(
      localIdx / (INFRACTION_EXAM_RULES.length * DRIVER_PROFILES.length)
    ) % FISCAL_CONTEXTS.length;
  const variant = Math.floor(
    localIdx /
      (INFRACTION_EXAM_RULES.length *
        DRIVER_PROFILES.length *
        FISCAL_CONTEXTS.length)
  );

  const rule = INFRACTION_EXAM_RULES[ruleIdx];
  const driver = DRIVER_PROFILES[driverIdx];
  const ctx = FISCAL_CONTEXTS[ctxIdx];

  const { options, correctIndex } = buildShuffledOptions(
    rule.correct,
    rule.wrongs,
    id
  );
  const variantTag = variant > 0 ? ` [Questão #${variant + 1}]` : '';

  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'infracoes',
    categoryLabel: EXAM_CATEGORY_LABELS.infracoes,
    difficulty: rule.difficulty,
    legalRef: rule.legalRef,
    photoKey: rule.photoKey,
    prompt: `${rule.prompt(driver, ctx)}${variantTag}`,
    options,
    correctIndex,
    explanation: `${rule.explanation} (${rule.legalRef}).`,
  };
}

// ---------------------------------------------------------------------------
// Family 4: Documentação Obrigatória, Regra 48h & Equipamento
// ---------------------------------------------------------------------------

interface DocsRuleTemplate {
  title: string;
  legalRef: string;
  photoKey: ExamPhotoKey;
  prompt: (actor: string, cond: string) => string;
  correct: string;
  wrongs: [string, string, string];
  explanation: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil';
}

const DOCS_RULE_TEMPLATES: DocsRuleTemplate[] = [
  {
    title: 'Carteira de Documentos Obrigatórios (Art. 83.º)',
    legalRef: 'Art. 83.º · Código de Estrada',
    photoKey: 'docs_kit',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Durante uma abordagem policial com ${actor} (${cond}), quais são os documentos essenciais de porte obrigatório exigidos ao condutor e à viatura?`,
    correct:
      'Carta de Condução, BI/Passaporte, Livrete e Título de Registo de Propriedade, Seguro Obrigatório, Taxa de Circulação e Inspeção (quando exigível)',
    wrongs: [
      'Apenas a Carta de Condução e uma fatura simples da compra da viatura',
      'Somente o Bilhete de Identidade e a chave reserva do automóvel',
      'Apenas o comprovativo do Seguro caso o veículo circule dentro do município',
    ],
    explanation:
      'O Art. 83.º CE obriga o condutor a fazer-se acompanhar da sua identificação, título de condução, documentos de propriedade, seguro e inspeção.',
  },
  {
    title: 'Regra das 48 Horas para Documentos Esquecidos',
    legalRef: 'Art. 83.º n.º 3 · Prazo de Apresentação',
    photoKey: 'docs_kit',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Se o condutor de ${actor} (${cond}) esqueceu a Carta de Condução válida em casa, de quanto tempo dispõe para a apresentar no posto policial indicado?`,
    correct:
      'Até 48 horas úteis/legais no posto da DTSER ou Polícia Nacional indicado no auto, evitando o agravamento da coima',
    wrongs: [
      'Até 30 dias úteis para tirar uma carta nova caso ainda não tenha tirado',
      'Não existe qualquer prazo; a viatura é sempre confiscada definitivamente',
      'Apenas 2 horas corridas antes de ser emitido mandado de apreensão',
    ],
    explanation:
      'A Regra das 48 horas (Art. 83.º CE) permite apresentar documentos válidos esquecidos em casa, mas não cobre documentos caducados ou inexistentes.',
  },
  {
    title: 'Validade da Regra das 48h com Documento Caducado',
    legalRef: 'Art. 83.º · Requisitos de Validade',
    photoKey: 'stop_check',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Ao circular com ${actor} (${cond}), o condutor tem o Seguro Obrigatório caducado há 2 meses e invoca o prazo das 48 horas para o renovar e apresentar depois. Isso é aceite?`,
    correct:
      'Não. A regra das 48 horas exige que o documento já estivesse válido na data exata da fiscalização',
    wrongs: [
      'Sim, pode renovar o seguro no dia seguinte e anular integralmente a autuação',
      'Sim, desde que pague um adicional de 10% sobre a apólice',
      'Sim, se for a primeira vez que circula sem seguro no ano corrente',
    ],
    explanation:
      'O documento apresentado nas 48 horas deve provar validade anterior ao momento da fiscalização; renovar após o auto não evita a infração.',
  },
  {
    title: 'Distância do Triângulo de Pré-Sinalização',
    legalRef: 'Art. 86.º · Sinalização de Perigo / Avaria',
    photoKey: 'road_accident',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Em caso de avaria imobilizando ${actor} na faixa de rodagem (${cond}), a que distância mínima atrás do veículo deve ser colocado o triângulo retrorrefletor?`,
    correct:
      'A pelo menos 30 metros da retaguarda do veículo, de forma a ser visível a uma distância mínima de 100 metros',
    wrongs: [
      'Encostado diretamente ao para-choques traseiro (a menos de 1 metro)',
      'Apenas a 5 metros da viatura sem necessidade de visibilidade prévia',
      'Em cima do tejadilho do veículo para não ser pisado por outros carros',
    ],
    explanation:
      'O triângulo deve ser colocado perpendicularmente ao pavimento a pelo menos 30 metros atrás do veículo e visível a 100 metros (Art. 86.º CE).',
  },
  {
    title: 'Uso Obrigatório de Colete Retrorrefletor',
    legalRef: 'Equipamento Obrigatório de Segurança',
    photoKey: 'docs_kit',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Quando o condutor de ${actor} precisa sair do veículo na faixa de rodagem ou berma após avaria (${cond}), quando deve vestir o colete retrorrefletor?`,
    correct:
      'Antes de sair do veículo para a via pública, sobretudo fora das localidades ou com visibilidade reduzida',
    wrongs: [
      'Apenas depois de colocar o triângulo e regressar ao interior do carro',
      'Somente se for agente de trânsito ou trabalhador de obras públicas',
      'Apenas durante o dia em parques de estacionamento privados',
    ],
    explanation:
      'O colete retrorrefletor deve estar guardado no habitáculo (não apenas na bagageira) para ser vestido antes de o condutor pisar a via.',
  },
  {
    title: 'Categoria B da Carta de Condução',
    legalRef: 'Art. 120.º · Categorias de Habilitação',
    photoKey: 'docs_kit',
    difficulty: 'Média',
    prompt: (_actor, cond) =>
      `O titular de uma Carta de Condução da Categoria B válida (${cond}) está habilitado a conduzir que tipo de veículos?`,
    correct:
      'Automóveis ligeiros com peso bruto até 3 500 kg e lotação até 9 lugares (incluindo o condutor)',
    wrongs: [
      'Qualquer autocarro de 45 lugares desde que circule dentro da cidade',
      'Veículos pesados articulados acima de 12 000 kg de peso bruto',
      'Exclusivamente motociclos de duas rodas de cilindrada superior a 600 cc',
    ],
    explanation:
      'A Categoria B habilita a condução de automóveis ligeiros até 3 500 kg de peso bruto e até 8 passageiros além do condutor (9 lugares no total).',
  },
  {
    title: 'Dístico do Seguro Obrigatório no Para-Brisas',
    legalRef: 'Lei do Seguro Automóvel Obrigatório',
    photoKey: 'docs_kit',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Onde deve permanecer afixado o dístico comprovativo do Seguro de Responsabilidade Civil Automóvel de ${actor} (${cond})?`,
    correct:
      'Em local bem visível do exterior no canto inferior direito do vidro para-brisas (ou local próprio em motociclos)',
    wrongs: [
      'Guardado fechado no porta-luvas longe da exposição solar',
      'Colado no vidro traseiro apenas em veículos de transporte escolar',
      'Não precisa estar afixado nem transportado se existir foto no telemóvel',
    ],
    explanation:
      'A não afixação ou ausência do dístico válido do seguro obrigatório constitui infração punida com coima no Código de Estrada.',
  },
  {
    title: 'Inspeção Periódica Obrigatória',
    legalRef: 'Regulamento de Inspeção de Veículos',
    photoKey: 'stop_check',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Qual é o objetivo principal da Inspeção Periódica Obrigatória exigida a ${actor} (${cond})?`,
    correct:
      'Verificar periodicamente as condições de segurança ativa e passiva (travões, direção, luzes, pneus) e emissões do veículo',
    wrongs: [
      'Substituir o pagamento anual da Taxa de Circulação e do Seguro',
      'Transferir automaticamente a propriedade do veículo para novo dono',
      'Autorizar o aumento dos limites de velocidade para o veículo inspecionado',
    ],
    explanation:
      'A inspeção garante que travões, suspensão, direção, pneus, iluminação e estrutura cumprem requisitos mínimos de circulação segura.',
  },
  {
    title: 'Transporte de Crianças em Sistemas de Retenção',
    legalRef: 'Art. 54.º · Transporte de Crianças',
    photoKey: 'phone_seatbelt',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Ao transportar uma criança com menos de 12 anos e estatura inferior a 1,35 m em ${actor} (${cond}), qual é a exigência legal?`,
    correct:
      'Utilizar um sistema de retenção homologado (cadeirinha/banco elevatório) adaptado ao peso e altura, preferencialmente no banco traseiro',
    wrongs: [
      'Transportar a criança ao colo do passageiro dianteiro com o mesmo cinto de adulto',
      'Permitir que viaje no banco traseiro sem cinto até aos 10 anos de idade',
      'Colocar cadeirinha virada para trás no banco dianteiro com o airbag frontal ativo',
    ],
    explanation:
      'Crianças devem viajar seguras em sistema de retenção homologado adequado ao tamanho; se instaladas à frente viradas para trás, o airbag frontal deve ser desativado.',
  },
];

function buildDocsQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 9 templates × 6 actors × 15 contexts × 67 variants = 54,270 -> modulo fits 54,000 cleanly
  const tmplIdx = localIdx % DOCS_RULE_TEMPLATES.length;
  const actorIdx =
    Math.floor(localIdx / DOCS_RULE_TEMPLATES.length) % VEHICLE_ACTORS.length;
  const condIdx =
    Math.floor(
      localIdx / (DOCS_RULE_TEMPLATES.length * VEHICLE_ACTORS.length)
    ) % SIGN_CONTEXTS.length;
  const variant = Math.floor(
    localIdx /
      (DOCS_RULE_TEMPLATES.length * VEHICLE_ACTORS.length * SIGN_CONTEXTS.length)
  );

  const tmpl = DOCS_RULE_TEMPLATES[tmplIdx];
  const actor = VEHICLE_ACTORS[actorIdx];
  const cond = SIGN_CONTEXTS[condIdx];

  const { options, correctIndex } = buildShuffledOptions(
    tmpl.correct,
    tmpl.wrongs,
    id
  );
  const variantTag = variant > 0 ? ` [Verificação #${variant + 1}]` : '';

  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'documentacao',
    categoryLabel: EXAM_CATEGORY_LABELS.documentacao,
    difficulty: tmpl.difficulty,
    legalRef: tmpl.legalRef,
    photoKey: tmpl.photoKey,
    prompt: `${tmpl.prompt(actor, cond)}${variantTag}`,
    options,
    correctIndex,
    explanation: `${tmpl.explanation} (${tmpl.legalRef}).`,
  };
}

// ---------------------------------------------------------------------------
// Family 5: Condução Defensiva, Iluminação & Primeiros Socorros
// ---------------------------------------------------------------------------

interface DefensiveTemplate {
  title: string;
  legalRef: string;
  photoKey: ExamPhotoKey;
  prompt: (actor: string, cond: string) => string;
  correct: string;
  wrongs: [string, string, string];
  explanation: string;
  difficulty: 'Fácil' | 'Média' | 'Difícil';
}

const DEFENSIVE_TEMPLATES: DefensiveTemplate[] = [
  {
    title: 'Uso de Luzes de Cruzamento (Médios) vs Máximos',
    legalRef: 'Art. 60.º e 61.º · Iluminação',
    photoKey: 'night',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Ao conduzir ${actor} durante a noite (${cond}) e ao cruzar-se com outro veículo em sentido contrário ou ao seguir a menos de 100 m atrás de outro carro, que luzes deve utilizar?`,
    correct:
      'Mudar de máximos (estrada) para médios (cruzamento) para evitar o encandeamento dos outros condutores',
    wrongs: [
      'Manter os máximos ligados para melhor visão lateral da berma',
      'Desligar todos os faróis dianteiros mantendo apenas os mínimos',
      'Acender as luzes de nevoeiro traseiras para avisar a aproximação',
    ],
    explanation:
      'As luzes de estrada (máximos) devem ser substituídas pelas de cruzamento (médios) ao cruzar com outro veículo ou peões e ao seguir atrás de outro veículo a menos de 100 m.',
  },
  {
    title: 'Distância Lateral ao Ultrapassar Velocípede ou Peão',
    legalRef: 'Art. 38.º · Segurança na Ultrapassagem',
    photoKey: 'highway',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Ao ultrapassar um velocípede ou peão na berma com ${actor} (${cond}), que margem lateral mínima de segurança deve garantir?`,
    correct:
      'Uma distância lateral mínima de 1,5 metros e velocidade moderada, ocupando a via adjacente se necessário',
    wrongs: [
      'Basta deixar 30 centímetros de distância desde que não toque no guiador',
      'Buzinar insistentemente a 1 metro de distância para o ciclista sair para a valeta',
      'Acelerar ao máximo para reduzir o tempo de passagem lateral',
    ],
    explanation:
      'A deslocação de ar provocada por automóveis pode desequilibrar velocípedes; deve-se manter folga lateral segura (mínimo 1,5 m).',
  },
  {
    title: 'Ângulos Mortos Antes de Mudar de Via',
    legalRef: 'Condução Defensiva · Verificação Espacial',
    photoKey: 'highway',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Antes de iniciar uma mudança de faixa ou ultrapassagem com ${actor} (${cond}), além de consultar os espelhos retrovisores, o que deve fazer o condutor?`,
    correct:
      'Efetuar uma verificação rápida por cima do ombro para eliminar o ângulo morto e ligar o indicador de direção com antecedência',
    wrongs: [
      'Mudar de faixa imediatamente assim que ligar o pisca sem olhar lateralmente',
      'Confiar exclusivamente no retrovisor interno central',
      'Acelerar bruscamente e só ligar o pisca após concluir a manobra',
    ],
    explanation:
      'Os espelhos não cobrem toda a zona lateral traseira (ângulo morto). Olhar rapidamente por cima do ombro previne colisões laterais com carros e motos.',
  },
  {
    title: 'Números de Emergência Rodoviária em Angola',
    legalRef: 'Proteção Civil e Socorro Rodoviário (Angola)',
    photoKey: 'road_accident',
    difficulty: 'Fácil',
    prompt: (_actor, cond) =>
      `Perante um acidente rodoviário com feridos (${cond}), quais são os números gratuitos de emergência em Angola para Polícia Nacional, Bombeiros e INEMA?`,
    correct:
      '113 (Polícia Nacional), 115 (Proteção Civil e Bombeiros) e 112 (INEMA — Emergência Médica)',
    wrongs: [
      '911 (Polícia), 999 (Bombeiros) e 100 (INEMA)',
      '110 (Polícia), 120 (Bombeiros) e 130 (INEMA)',
      'Apenas o número 118 funciona em todo o território nacional',
    ],
    explanation:
      'Em Angola, os contactos de socorro rodoviário são 113 (Polícia Nacional), 115 (Bombeiros) e 112 (INEMA — emergência médica).',
  },
  {
    title: 'Remoção de Capacete a Motociclista Acidentado',
    legalRef: 'Primeiros Socorros Rodoviários',
    photoKey: 'road_accident',
    difficulty: 'Difícil',
    prompt: (_actor, cond) =>
      `Ao prestar auxílio inicial a um motociclista caído e consciente após sinistro (${cond}), deve retirar-lhe o capacete imediatamente?`,
    correct:
      'Não. Nunca se deve retirar o capacete a um acidentado (salvo risco extremo de asfixia por pessoal treinado), devido ao risco grave de lesão cervical',
    wrongs: [
      'Sim, deve retirar-se logo o capacete e sentar a vítima encostada ao veículo',
      'Sim, para que o motociclista possa beber água rapidamente',
      'Sim, puxando o capacete com força pelo queixo para aliviar o peso',
    ],
    explanation:
      'Retirar o capacete sem imobilização médica pode agravar fraturas da coluna cervical causando paralisia irreversível. Deve-se apenas abrir a viseira se necessário.',
  },
  {
    title: 'Comportamento ao Ser Encandeado à Noite',
    legalRef: 'Art. 60.º e Condução Noturna Defensiva',
    photoKey: 'night',
    difficulty: 'Média',
    prompt: (actor, cond) =>
      `Enquanto conduz ${actor} à noite (${cond}), um veículo em sentido contrário não desliga os máximos e encandeia-o. Qual é a reação mais segura?`,
    correct:
      'Desviar o olhar ligeiramente para a linha guia da berma direita, reduzir a velocidade sem travar de chofre e fazer um breve sinal de luzes',
    wrongs: [
      'Ligar também os máximos permanentemente e olhar diretamente para os faróis contrários',
      'Fechar os olhos durante 3 segundos até o veículo passar',
      'Desviar o carro para a faixa esquerda para evitar os faróis',
    ],
    explanation:
      'Olhar para a linha da berma direita mantém a orientação na faixa sem fixar a luz intensa, enquanto a redução suave de velocidade preserva a segurança.',
  },
  {
    title: 'Linha Contínua vs Linha Tracejada (Descontínua)',
    legalRef: 'Marcas Rodoviárias Longitudinais',
    photoKey: 'highway',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Numa estrada de dois sentidos (${cond}), a marcação central apresenta uma linha contínua do lado de ${actor} e uma linha descontínua do lado contrário. Pode iniciar ultrapassagem?`,
    correct:
      'Não. Quando a linha mais próxima do seu lado é contínua, é absolutamente proibido transpô-la ou pisá-la',
    wrongs: [
      'Sim, porque existe uma linha descontínua paralela no centro da faixa',
      'Sim, se a ultrapassagem durar menos de 4 segundos',
      'Sim, apenas para ultrapassar veículos lentos dentro da cidade',
    ],
    explanation:
      'Em linhas mistas (contínua + descontínua), o condutor deve obedecer estritamente à linha situada mais próxima do seu sentido de marcha.',
  },
  {
    title: 'Uso de Luzes em Túneis ou Sob Forte Chuva/Cacimbo',
    legalRef: 'Art. 60.º · Visibilidade Reduzida',
    photoKey: 'rain',
    difficulty: 'Fácil',
    prompt: (actor, cond) =>
      `Ao entrar num túnel iluminado durante o dia ou sob chuva forte com ${actor} (${cond}), que iluminação deve ativar?`,
    correct:
      'Acender obrigatoriamente as luzes de cruzamento (médios), mesmo durante o dia e mesmo que o túnel tenha iluminação própria',
    wrongs: [
      'Circular apenas com luzes de presença (mínimos) ou totalmente apagado',
      'Ligar os quatro indicadores de perigo (piscas) durante toda a travessia do túnel',
      'Acender os máximos dentro de túneis urbanos com tráfego',
    ],
    explanation:
      'Em túneis e condições de visibilidade reduzida (chuva intensa, cacimbo, poeira) é obrigatório circular com os médios ligados.',
  },
  {
    title: 'Regra PAS (Prevenir, Alertar, Socorrer) em Sinistro',
    legalRef: 'Norma Internacional de Socorro Rodoviário',
    photoKey: 'road_accident',
    difficulty: 'Média',
    prompt: (_actor, cond) =>
      `Ao deparar-se com um acidente rodoviário (${cond}), qual é a ordem correta de atuação segundo o protocolo PAS?`,
    correct:
      '1.º Proteger/Prevenir novos acidentes (colete, triângulo, desligar ignições); 2.º Alertar os serviços de emergência (113/115/112); 3.º Socorrer sem agravar lesões',
    wrongs: [
      '1.º Mover imediatamente todos os feridos para fora da estrada; 2.º Tirar fotos; 3.º Ligar aos familiares',
      '1.º Dar líquidos aos feridos inconscientes; 2.º Retirar capacetes; 3.º Sair do local',
      '1.º Alertar a seguradora antes de sinalizar o local do acidente',
    ],
    explanation:
      'O protocolo PAS começa sempre por Proteger a zona para evitar novos embates, seguido de Alertar com localização exata e Socorrer em segurança.',
  },
];

function buildDefensiveQuestion(id: number, localIdx: number): DrivingExamQuestion {
  // 9 templates × 6 actors × 15 contexts × 67 variants
  const tmplIdx = localIdx % DEFENSIVE_TEMPLATES.length;
  const actorIdx =
    Math.floor(localIdx / DEFENSIVE_TEMPLATES.length) % VEHICLE_ACTORS.length;
  const condIdx =
    Math.floor(
      localIdx / (DEFENSIVE_TEMPLATES.length * VEHICLE_ACTORS.length)
    ) % SIGN_CONTEXTS.length;
  const variant = Math.floor(
    localIdx /
      (DEFENSIVE_TEMPLATES.length * VEHICLE_ACTORS.length * SIGN_CONTEXTS.length)
  );

  const tmpl = DEFENSIVE_TEMPLATES[tmplIdx];
  const actor = VEHICLE_ACTORS[actorIdx];
  const cond = SIGN_CONTEXTS[condIdx];

  const { options, correctIndex } = buildShuffledOptions(
    tmpl.correct,
    tmpl.wrongs,
    id
  );
  const variantTag = variant > 0 ? ` [Cenário #${variant + 1}]` : '';

  return {
    id,
    displayCode: `Q-${String(id + 1).padStart(6, '0')}`,
    category: 'defensiva',
    categoryLabel: EXAM_CATEGORY_LABELS.defensiva,
    difficulty: tmpl.difficulty,
    legalRef: tmpl.legalRef,
    photoKey: tmpl.photoKey,
    prompt: `${tmpl.prompt(actor, cond)}${variantTag}`,
    options,
    correctIndex,
    explanation: `${tmpl.explanation} (${tmpl.legalRef}).`,
  };
}

// ---------------------------------------------------------------------------
// Unified Question Lookup (0 .. 323,999)
// ---------------------------------------------------------------------------

const FAMILY_BLOCK = 54_000;

export function getDrivingQuestionById(rawId: number): DrivingExamQuestion {
  const id =
    ((Math.floor(rawId) % TOTAL_EXAM_QUESTIONS) + TOTAL_EXAM_QUESTIONS) %
    TOTAL_EXAM_QUESTIONS;

  const family = Math.floor(id / FAMILY_BLOCK);
  const localIdx = id % FAMILY_BLOCK;

  switch (family) {
    case 0:
      return buildSignQuestion(id, localIdx);
    case 1:
      return buildPriorityQuestion(id, localIdx);
    case 2:
      return buildSpeedQuestion(id, localIdx);
    case 3:
      return buildInfractionQuestion(id, localIdx);
    case 4:
      return buildDocsQuestion(id, localIdx);
    default:
      return buildDefensiveQuestion(id, localIdx);
  }
}
