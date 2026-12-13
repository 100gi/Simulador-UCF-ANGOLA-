export type SeverityLevel = 'leve' | 'grave' | 'muito_grave';

export type InfractionPhotoKey =
  | 'parking'
  | 'phone_seatbelt'
  | 'speed'
  | 'redlight'
  | 'stop_check'
  | 'docs_kit'
  | 'road_accident';

export interface TrafficInfraction {
  id: string;
  code: string;
  title: string;
  description: string;
  severity: SeverityLevel;
  minUcf: number;
  maxUcf: number;
  accessorySanction?: string;
  photoKey: InfractionPhotoKey;
  howSanctioned: string;
  whySanctioned: string;
  preventionMeasures: string[];
}

export interface MandatoryDocumentItem {
  id: string;
  iconName: 'badge' | 'id_card' | 'description' | 'verified_user' | 'receipt_long' | 'build_circle';
  title: string;
  note: string;
  defaultChecked: boolean;
}

export const DEFAULT_UCF_VALUE_AOA = 88;

export const SEVERITY_META: Record<
  SeverityLevel,
  { label: string; legalNote: string }
> = {
  leve: {
    label: 'Leve',
    legalNote: 'Coima pecuniária sem inibição direta de condução na primeira infração.',
  },
  grave: {
    label: 'Grave',
    legalNote: 'Sujeita a coima agravada e eventual inibição temporária de conduzir.',
  },
  muito_grave: {
    label: 'Muito Grave',
    legalNote: 'Envolve sanção acessória de inibição de conduzir ou retenção da viatura.',
  },
};

export const TRAFFIC_INFRACTIONS: TrafficInfraction[] = [
  {
    id: 'estacionamento-proibido',
    code: 'Art. 50.º CE',
    title: 'Estacionamento em local proibido ou passeio',
    description: 'Estacionar em zona sinalizada com proibição, passadeira ou cima do passeio.',
    severity: 'leve',
    minUcf: 20,
    maxUcf: 100,
    photoKey: 'parking',
    howSanctioned:
      'Sancionada como transgressão leve com coima graduada entre 20 e 100 UCF, acrescida do adicional legal de 10%. Em vias de grande congestionamento ou quando bloqueia passadeiras e garagens, o agente pode ordenar o bloqueio ou reboque da viatura com custos de remoção a cargo do proprietário.',
    whySanctioned:
      'Veículos mal estacionados reduzem a visibilidade dos peões nas passadeiras, obrigam crianças e idosos a caminhar na faixa de rodagem e criam estrangulamentos que impedem a passagem de ambulâncias e bombeiros.',
    preventionMeasures: [
      'Respeite sempre os sinais verticais de proibição de parar/estacionar e as linhas amarelas no lancil.',
      'Mantenha pelo menos 5 metros livres antes de passadeiras, esquinas e cruzamentos.',
      'Utilize parques autorizados ou zonas de estacionamento demarcadas, mesmo que implique caminhar mais dois minutos.',
    ],
  },
  {
    id: 'falta-triangulo-colete',
    code: 'Art. 86.º CE',
    title: 'Falta de triângulo ou colete retrorrefletor',
    description: 'Ausência de equipamento obrigatório de pré-sinalização de perigo na viatura.',
    severity: 'leve',
    minUcf: 15,
    maxUcf: 75,
    photoKey: 'docs_kit',
    howSanctioned:
      'Enquadrada como infração leve entre 15 e 75 UCF, verificada durante fiscalizações rodoviárias ou após avaria na via pública. A coima é emitida por Auto de Transgressão e liquidada via guia RUPE no prazo voluntário de 15 dias úteis.',
    whySanctioned:
      'Uma viatura imobilizada na berma ou na faixa de rodagem sem sinalização visível — sobretudo ao anoitecer ou em curvas — provoca colisões traseiras graves e atropelamentos de condutores que saem do carro sem colete refletor.',
    preventionMeasures: [
      'Guarde o colete retrorrefletor no porta-luvas ou bolsa da porta para vesti-lo antes mesmo de sair do carro.',
      'Confirme que o triângulo está íntegro e acessível na bagageira antes de viagens interprovinciais.',
      'Em caso de avaria, coloque o triângulo a pelo menos 30 metros atrás da viatura de forma bem visível.',
    ],
  },
  {
    id: 'falta-distico-seguro',
    code: 'Art. 83.º CE',
    title: 'Falta de dístico de seguro afixado',
    description: 'Seguro de responsabilidade civil válido mas sem dístico visível no para-brisas.',
    severity: 'leve',
    minUcf: 15,
    maxUcf: 75,
    photoKey: 'docs_kit',
    howSanctioned:
      'Punida com coima leve entre 15 e 75 UCF quando o veículo possui apólice ativa mas não exibe o dístico no vidro. Caso não apresente também o certificado da apólice no local, tem 48 horas para comprovar na DTSER/PN que o seguro estava válido.',
    whySanctioned:
      'O dístico visível permite às autoridades verificar rapidamente o cumprimento do seguro obrigatório contra terceiros, protegendo vítimas de sinistros rodoviários contra danos materiais e corporais não indemnizados.',
    preventionMeasures: [
      'Afixe o dístico oficial no canto inferior ou superior direito do para-brisas assim que receber a apólice.',
      'Mantenha o certificado físico do seguro junto ao Livrete dentro da viatura.',
      'Anote a data de expiração da apólice no calendário do telemóvel com alerta de 15 dias.',
    ],
  },
  {
    id: 'manobra-sem-sinal',
    code: 'Art. 21.º CE',
    title: 'Manobra sem sinalização luminosa (pisca)',
    description: 'Mudança de direção, faixa de rodagem ou inversão de marcha sem sinalizar.',
    severity: 'leve',
    minUcf: 20,
    maxUcf: 100,
    photoKey: 'parking',
    howSanctioned:
      'Constitui transgressão leve sancionada entre 20 e 100 UCF mais adicional de 10%, aplicada sempre que o agente observa mudança súbita de via, viragem ou saída de estacionamento sem acionamento prévio dos indicadores de mudança de direção.',
    whySanctioned:
      'Mudanças de trajetória sem aviso antecipado retiram tempo de reação aos motociclistas e condutores que circulam nas faixas adjacentes, sendo uma das principais causas de toques laterais e quedas em avenidas urbanas.',
    preventionMeasures: [
      'Acione o pisca com antecedência mínima de 3 a 5 segundos antes de iniciar qualquer mudança de faixa ou viragem.',
      'Verifique espelhos retrovisores e ângulo morto antes de movimentar o volante.',
      'Substitua imediatamente lâmpadas de pisca fundidas quando notar o ritmo acelerado no painel.',
    ],
  },
  {
    id: 'uso-indevido-buzina',
    code: 'Art. 22.º CE',
    title: 'Uso abusivo de sinais sonoros (buzina)',
    description: 'Utilização injustificada da buzina dentro das localidades ou junto a hospitais.',
    severity: 'leve',
    minUcf: 15,
    maxUcf: 75,
    photoKey: 'parking',
    howSanctioned:
      'Sancionada como infração leve entre 15 e 75 UCF quando utilizada por impaciência no trânsito, chamamento ou em zonas de silêncio sinalizadas (hospitais, escolas e tribunais), fora de situações reais de perigo iminente.',
    whySanctioned:
      'A poluição sonora urbana agrava o stress rodoviário, perturba unidades hospitalares e confunde peões e condutores sobre a existência de um verdadeiro alerta de emergência na via.',
    preventionMeasures: [
      'Reserve a buzina estritamente para prevenir acidentes iminentes ou em curvas cegas fora das localidades.',
      'À noite dentro da cidade, prefira breves sinais luminosos (alternância de médios/máximos) em vez de buzinar.',
      'Redobre a atenção ao passar junto a hospitais, escolas e áreas residenciais.',
    ],
  },
  {
    id: 'telemovel-conducao',
    code: 'Art. 82.º CE',
    title: 'Uso de telemóvel durante a condução',
    description: 'Manusear telemóvel ou usar auscultadores em ambos os ouvidos ao conduzir.',
    severity: 'grave',
    minUcf: 50,
    maxUcf: 250,
    accessorySanction: 'Inibição de conduzir de 1 a 6 meses em caso de reincidência.',
    photoKey: 'phone_seatbelt',
    howSanctioned:
      'Transgressão grave punida com coima de 50 a 250 UCF (acrescida de 10%), podendo alcançar o dobro em caso de reincidência num período de 12 meses e implicar sanção acessória de inibição temporária de conduzir de 1 a 6 meses.',
    whySanctioned:
      'Ler ou responder mensagens desvia os olhos da estrada durante 4 a 5 segundos — a 60 km/h o carro percorre quase 80 metros totalmente às cegas, multiplicando drasticamente o risco de atropelamento e colisão.',
    preventionMeasures: [
      'Fixe o telemóvel num suporte de painel antes de arrancar se precisar de navegação GPS.',
      'Ative o modo "Não incomodar ao conduzir" ou utilize sistema mãos-livres integrado sem auscultadores duplos.',
      'Se precisar de digitar ou fazer uma chamada importante, estacione primeiro num local seguro.',
    ],
  },
  {
    id: 'falta-cinto-capacete',
    code: 'Art. 80.º CE',
    title: 'Falta de cinto de segurança ou capacete',
    description: 'Condução sem utilização do cinto de segurança ou capacete de proteção homologado.',
    severity: 'grave',
    minUcf: 40,
    maxUcf: 200,
    photoKey: 'phone_seatbelt',
    howSanctioned:
      'Classificada como infração grave entre 40 e 200 UCF por ocupante em falta ou por condutor sem cinto/capacete afivelado. Embora não justifique apreensão da viatura por si só, obriga à colocação imediata do equipamento antes de retomar a marcha.',
    whySanctioned:
      'Mesmo a velocidades urbanas de 40 a 50 km/h, uma travagem brusca ou embate frontal projeta o corpo contra o para-brisas ou asfalto; o cinto e o capacete reduzem em mais de metade a probabilidade de lesões fatais.',
    preventionMeasures: [
      'Crie o hábito automático de colocar o cinto antes de ligar a ignição, incluindo nos bancos traseiros.',
      'Para motociclistas, use capacete homologado com viseira limpa e correia bem ajustada ao queixo.',
      'Verifique se cadeirinhas infantis estão corretamente presas para passageiros menores.',
    ],
  },
  {
    id: 'excesso-velocidade-moderado',
    code: 'Art. 27.º CE',
    title: 'Excesso de velocidade até 30 km/h (localidade)',
    description: 'Ultrapassar o limite legal de velocidade até 30 km/h em zona urbana.',
    severity: 'grave',
    minUcf: 60,
    maxUcf: 300,
    accessorySanction: 'Possível inibição de conduzir de 1 a 6 meses.',
    photoKey: 'speed',
    howSanctioned:
      'Sancionada como contraordenação grave entre 60 e 300 UCF com adicional de 10%, apurada por radar fixo, móvel ou patrulha da DTSER. Em caso de reincidência duplica os limites e pode levar à suspensão da carta de 1 a 6 meses.',
    whySanctioned:
      'Dentro das localidades a presença de peões e cruzamentos é constante; aumentar a velocidade de 50 para 80 km/h mais do que duplica a distância necessária para imobilizar o veículo numa travagem de emergência.',
    preventionMeasures: [
      'Observe os sinais circulares de velocidade máxima à entrada de zonas urbanas, escolas e obras.',
      'Utilize o limitador de velocidade ou controlo de cruzeiro em vias rápidas retilíneas.',
      'Saia com 10 a 15 minutos de margem para não compensar atrasos no acelerador.',
    ],
  },
  {
    id: 'ultrapassagem-proibida',
    code: 'Art. 38.º CE',
    title: 'Ultrapassagem em traço contínuo ou passadeira',
    description: 'Efetuar ultrapassagem em local de visibilidade reduzida, curva ou linha contínua.',
    severity: 'grave',
    minUcf: 60,
    maxUcf: 300,
    accessorySanction: 'Inibição de conduzir de 1 a 6 meses.',
    photoKey: 'speed',
    howSanctioned:
      'Infração grave punida com 60 a 300 UCF mais adicional de 10%, acompanhada frequentemente da sanção acessória de inibição de conduzir de 1 a 6 meses por colocar diretamente em risco veículos em sentido contrário ou peões.',
    whySanctioned:
      'O traço contínuo e as aproximações de passadeiras existem onde a distância de visibilidade é insuficiente para abortar uma manobra ou onde o carro ao lado bloqueia a visão de quem atravessa a pé.',
    preventionMeasures: [
      'Nunca pise ou transponha uma linha longitudinal contínua ou dupla contínua para ultrapassar.',
      'Reduza a velocidade ao aproximar-se de passadeiras mesmo que os veículos ao lado estejam parados.',
      'Aguarde por trechos retos com linha tracejada e visibilidade ampla antes de iniciar qualquer ultrapassagem.',
    ],
  },
  {
    id: 'falta-inspecao',
    code: 'Art. 114.º CE',
    title: 'Circulação sem inspeção periódica válida',
    description: 'Conduzir veículo sujeito a inspeção obrigatória com o prazo vencido.',
    severity: 'grave',
    minUcf: 50,
    maxUcf: 250,
    accessorySanction: 'Apreensão do documento da viatura até regularização.',
    photoKey: 'docs_kit',
    howSanctioned:
      'Transgressão grave sancionada entre 50 e 250 UCF, podendo implicar a apreensão preventiva do documento de circulação (guia de substituição temporária) até que a viatura seja submetida e aprovada num centro de inspeção autorizado.',
    whySanctioned:
      'Travões gastos, pneus carecas, folgas na direção ou faróis desalinhados transformam o carro num perigo mecânico constante para o próprio condutor e para terceiros em piso molhado ou noturno.',
    preventionMeasures: [
      'Acompanhe a validade da ficha de inspeção e agende a vistoria técnica antes da data limite.',
      'Faça revisão periódica de travões, iluminação, limpa-para-brisas e profundidade dos pneus.',
      'Guarde a ficha de inspeção aprovada junto ao Livrete para exibição imediata em fiscalizações.',
    ],
  },
  {
    id: 'desrespeito-stop',
    code: 'Art. 29.º CE',
    title: 'Desrespeito ao sinal STOP ou prioridade',
    description: 'Não imobilizar a viatura perante sinal de paragem obrigatória ou cedência.',
    severity: 'grave',
    minUcf: 60,
    maxUcf: 300,
    accessorySanction: 'Inibição de conduzir de 1 a 6 meses.',
    photoKey: 'redlight',
    howSanctioned:
      'Sancionada como infração grave entre 60 e 300 UCF acrescida de 10%, com possível aplicação de sanção acessória de inibição de condução de 1 a 6 meses, agravada sempre que resulte em colisão no cruzamento.',
    whySanctioned:
      'Apenas abrandar num sinal STOP impede a avaliação correta da velocidade real dos veículos na via principal, causando colisões laterais de elevado impacto em cruzamentos urbanos e entroncamentos.',
    preventionMeasures: [
      'Imobilize completamente as rodas junto à linha de paragem do sinal STOP durante pelo menos 2 segundos.',
      'Olhe para a esquerda, direita e novamente para a esquerda antes de avançar.',
      'Em rotundas e cruzamentos sem sinalização, respeite rigorosamente a prioridade de quem já circula ou vem da direita.',
    ],
  },
  {
    id: 'sinal-vermelho',
    code: 'Art. 145.º CE',
    title: 'Desrespeito ao sinal vermelho ou agente',
    description: 'Avançar com luz vermelha no semáforo ou desobedecer a ordem de paragem policial.',
    severity: 'muito_grave',
    minUcf: 100,
    maxUcf: 500,
    accessorySanction: 'Inibição de conduzir de 2 a 12 meses.',
    photoKey: 'redlight',
    howSanctioned:
      'Classificada como infração muito grave entre 100 e 500 UCF (duplicada em reincidência), com sanção acessória obrigatória de inibição de conduzir de 2 a 12 meses. Desobedecer a ordem expressa de agente regulador agrava ainda a responsabilidade legal.',
    whySanctioned:
      'Cruzar um semáforo vermelho intercepta em alta velocidade o fluxo transversal que tem luz verde e os peões em travessia autorizada, gerando acidentes laterais frequentemente mortais.',
    preventionMeasures: [
      'Prepare a travagem assim que a luz amarela acender; nunca acelere para tentar "passar à justa".',
      'Mantenha distância do veículo da frente para visualizar semáforos elevados sem obstrução.',
      'As indicações gestuais de um agente de trânsito prevalecem sempre sobre os semáforos — obedeça imediatamente.',
    ],
  },
  {
    id: 'alcool-conducao',
    code: 'Art. 79.º CE',
    title: 'Condução sob efeito de álcool (≥ 0,6 g/l)',
    description: 'Taxa de alcoolémia igual ou superior ao limite legal ou sob efeito de psicotrópicos.',
    severity: 'muito_grave',
    minUcf: 150,
    maxUcf: 750,
    accessorySanction: 'Inibição de conduzir de 3 a 24 meses e retenção imediata da viatura.',
    photoKey: 'stop_check',
    howSanctioned:
      'Infração muito grave punida com coima de 150 a 750 UCF mais 10%, inibição de conduzir de 3 a 24 meses e impedimento imediato de continuar a conduzir (retenção da viatura até entrega a condutor sóbrio ou reboque). Taxas criminais implicam detenção e processo judicial.',
    whySanctioned:
      'O álcool degrada a coordenação motora, reduz o campo visual periférico, cria falsa confiança e atrasa o reflexo de travagem em frações críticas de segundo, sendo um dos maiores fatores de mortalidade rodoviária.',
    preventionMeasures: [
      'Adote tolerância zero pessoal: se vai ingerir bebidas alcoólicas, não leve a viatura ou eleja um condutor designado.',
      'Utilize táxi por aplicativo ou transporte alternativo no regresso de convívios noturnos.',
      'Lembre-se de que café, água ou banho frio não aceleram a eliminação do álcool no organismo.',
    ],
  },
  {
    id: 'excesso-velocidade-elevado',
    code: 'Art. 145.º CE',
    title: 'Excesso de velocidade superior a 40 km/h',
    description: 'Exceder em mais de 40 km/h o limite máximo estabelecido para a via.',
    severity: 'muito_grave',
    minUcf: 120,
    maxUcf: 600,
    accessorySanction: 'Inibição de conduzir de 2 a 12 meses.',
    photoKey: 'speed',
    howSanctioned:
      'Transgressão muito grave com coima entre 120 e 600 UCF (duplicada se reincidente), mais sanção acessória de inibição de conduzir de 2 a 12 meses e registo no cadastro do condutor pela DTSER.',
    whySanctioned:
      'Circular a mais de 40 km/h acima do limite reduz drasticamente a aderência em curva, anula a capacidade de desvio perante buracos ou obstáculos súbitos e torna qualquer impacto praticamente incompatível com a sobrevivência de peões.',
    preventionMeasures: [
      'Reduza progressivamente em descidas longas e estradas nacionais ao aproximar-se de aglomerados populacionais.',
      'Respeite os limites diferenciados em piso molhado pela chuva, reduzindo a velocidade em pelo menos 20%.',
      'Monitorize o velocímetro regularmente em vias largas onde a sensação de velocidade engana.',
    ],
  },
  {
    id: 'sem-carta',
    code: 'Art. 121.º CE',
    title: 'Condução sem Carta de Condução válida',
    description: 'Conduzir veículo na via pública sem estar legalmente habilitado para a categoria.',
    severity: 'muito_grave',
    minUcf: 150,
    maxUcf: 750,
    accessorySanction: 'Apreensão imediata da viatura e participação ao Ministério Público.',
    photoKey: 'stop_check',
    howSanctioned:
      'Sancionada com coima muito grave de 150 a 750 UCF (acrescida de 10%), apreensão imediata do veículo pelas autoridades e participação ao Ministério Público por condução ilegal sem habilitação legal, além de anulação de cobertura de seguro em sinistro.',
    whySanctioned:
      'Conduzir sem formação teórica e prática examinada pelo Estado coloca toda a comunidade viária em risco elevado, além de deixar terceiros desprotegidos por exclusão contratual das seguradoras.',
    preventionMeasures: [
      'Frequente uma escola de condução credenciada e conclua os exames antes de assumir o volante na via pública.',
      'Confirme que a categoria da sua carta (A, B, C, D) corresponde ao veículo que vai conduzir.',
      'Nunca entregue a viatura a familiares ou amigos que não possuam carta válida.',
    ],
  },
  {
    id: 'contramao',
    code: 'Art. 13.º CE',
    title: 'Circulação em sentido oposto (contramão)',
    description: 'Transitar em sentido contrário ao legalmente estabelecido nas faixas ou autoestradas.',
    severity: 'muito_grave',
    minUcf: 120,
    maxUcf: 600,
    accessorySanction: 'Inibição de conduzir de 2 a 12 meses.',
    photoKey: 'speed',
    howSanctioned:
      'Enquadrada como transgressão muito grave entre 120 e 600 UCF mais adicional de 10%, aplicando-se a sanção acessória de inibição de conduzir de 2 a 12 meses. Em vias rápidas ou autoestradas pode implicar imobilização imediata.',
    whySanctioned:
      'O choque frontal soma as velocidades de ambos os veículos que circulam em sentidos opostos, produzindo energia cinética extrema com altíssima letalidade e efeito surpresa total.',
    preventionMeasures: [
      'Atenção redobrada aos sinais de sentido proibido e sentido obrigatório ao sair de parques ou cruzamentos.',
      'Se enganar-se numa saída ou acesso, nunca faça marcha-atrás nem inversão em sentido proibido; siga até ao próximo retorno seguro.',
      'À noite, verifique sempre a orientação das setas pintadas no pavimento.',
    ],
  },
  {
    id: 'fuga-acidente',
    code: 'Art. 87.º CE',
    title: 'Abandono do local de acidente',
    description: 'Ausentar-se do local após envolvimento em acidente de viação ou omitir auxílio.',
    severity: 'muito_grave',
    minUcf: 150,
    maxUcf: 750,
    accessorySanction: 'Inibição de conduzir de 6 a 24 meses e responsabilidade criminal.',
    photoKey: 'road_accident',
    howSanctioned:
      'Sancionada com coima máxima muito grave de 150 a 750 UCF, inibição de conduzir de 6 a 24 meses e responsabilidade criminal autónoma por omissão de auxílio e fuga ao sinistro, sujeita a investigação policial e judicial.',
    whySanctioned:
      'Os primeiros minutos após um acidente determinam a sobrevivência de feridos através do socorro médico (INEMA 112); fugir impede a assistência às vítimas e obstrui o apuramento de responsabilidades.',
    preventionMeasures: [
      'Em qualquer acidente, imobilize a viatura em segurança, ligue os 4 piscas e sinalize o local.',
      'Verifique imediatamente se há feridos e ligue para os serviços de emergência (112 / 113 / 115).',
      'Permaneça no local até à chegada da Polícia Nacional / DTSER e partilhe identificação e dados do seguro.',
    ],
  },
];

export const MANDATORY_DOCUMENTS: MandatoryDocumentItem[] = [
  {
    id: 'bi',
    iconName: 'badge',
    title: 'Bilhete de Identidade (BI) ou Passaporte',
    note: 'Válido e legível',
    defaultChecked: true,
  },
  {
    id: 'carta',
    iconName: 'id_card',
    title: 'Carta de Condução',
    note: 'Adequada à categoria do veículo e dentro da validade',
    defaultChecked: true,
  },
  {
    id: 'livrete',
    iconName: 'description',
    title: 'Livrete e Título de Registo de Propriedade',
    note: 'Ou documento único automóvel',
    defaultChecked: true,
  },
  {
    id: 'seguro',
    iconName: 'verified_user',
    title: 'Seguro Obrigatório de Responsabilidade Civil',
    note: 'Dístico afixado no para-brisas + certificado',
    defaultChecked: true,
  },
  {
    id: 'taxa',
    iconName: 'receipt_long',
    title: 'Taxa de Circulação e Fiscalização de Trânsito',
    note: 'Comprovativo do ano em curso',
    defaultChecked: true,
  },
  {
    id: 'inspecao',
    iconName: 'build_circle',
    title: 'Inspeção Periódica Obrigatória',
    note: 'Quando aplicável à idade/categoria do veículo',
    defaultChecked: true,
  },
];

export type NotaryCategory = 'notariado' | 'automovel' | 'civil_predial';

export interface NotaryFeeItem {
  id: string;
  code: string;
  category: NotaryCategory;
  title: string;
  description: string;
  minUcf: number;
  maxUcf: number;
}

export const NOTARY_CATEGORY_LABELS: Record<NotaryCategory, string> = {
  notariado: 'Notariado',
  automovel: 'Registo Automóvel',
  civil_predial: 'Civil, Predial & Comercial',
};

export const NOTARY_FEES: NotaryFeeItem[] = [
  {
    id: 'reconhecimento-assinatura',
    code: 'Tab. Notarial',
    category: 'notariado',
    title: 'Reconhecimento presencial de assinatura',
    description: 'Reconhecimento por semelhança ou presencial de assinatura em documento particular.',
    minUcf: 15,
    maxUcf: 30,
  },
  {
    id: 'autenticacao-documentos',
    code: 'Tab. Notarial',
    category: 'notariado',
    title: 'Autenticação e pública-forma de cópias',
    description: 'Conferência e certificação notarial de fotocópias de BI, diplomas ou contratos.',
    minUcf: 10,
    maxUcf: 25,
  },
  {
    id: 'procuracao-simples',
    code: 'Cartório Notarial',
    category: 'notariado',
    title: 'Procuração pública ou termo de autenticação',
    description: 'Outorga de poderes de representação perante terceiros ou instituições.',
    minUcf: 40,
    maxUcf: 100,
  },
  {
    id: 'escritura-publica',
    code: 'Cartório Notarial',
    category: 'notariado',
    title: 'Escritura pública (ato base / valor indeterminado)',
    description: 'Celebração de escritura notarial sujeita a emolumentos base e participação emolumentar.',
    minUcf: 150,
    maxUcf: 450,
  },
  {
    id: 'registo-automovel-transferencia',
    code: 'Cons. Automóvel',
    category: 'automovel',
    title: 'Registo de transmissão de propriedade automóvel',
    description: 'Averbação de compra e venda de viatura e emissão de novo Título de Registo.',
    minUcf: 60,
    maxUcf: 140,
  },
  {
    id: 'segunda-via-livrete',
    code: 'Cons. Automóvel',
    category: 'automovel',
    title: '2.ª via ou averbamento no Registo Automóvel',
    description: 'Substituição de título por extravio, alteração de morada ou mudança de cor.',
    minUcf: 35,
    maxUcf: 80,
  },
  {
    id: 'certidao-civil',
    code: 'Registo Civil',
    category: 'civil_predial',
    title: 'Certidão de nascimento, casamento ou óbito',
    description: 'Emissão de certidão narrativa completa ou de cópia integral na Conservatória.',
    minUcf: 10,
    maxUcf: 25,
  },
  {
    id: 'certidao-predial-comercial',
    code: 'Reg. Predial/Comercial',
    category: 'civil_predial',
    title: 'Certidão predial ou matrícula comercial',
    description: 'Certidão permanente ou de teor de imóvel ou sociedade comercial.',
    minUcf: 45,
    maxUcf: 120,
  },
];

// Fixed Angolan national public holidays (MM-DD)
const ANGOLA_FIXED_HOLIDAYS = new Set([
  '01-01', // Ano Novo
  '02-04', // Início da Luta Armada
  '03-08', // Dia Internacional da Mulher
  '04-04', // Dia da Paz e Reconciliação Nacional
  '05-01', // Dia Internacional do Trabalhador
  '09-17', // Dia do Fundador da Nação e dos Heróis Nacionais
  '11-02', // Dia dos Finados
  '11-11', // Dia da Independência Nacional
  '12-25', // Dia de Natal e da Família
]);

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function isAngolanBusinessDay(date: Date): boolean {
  const day = date.getDay();
  if (day === 0 || day === 6) return false;
  const key = `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  return !ANGOLA_FIXED_HOLIDAYS.has(key);
}

export function parseLocalIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day);
  if (d.getFullYear() !== year || d.getMonth() !== month || d.getDate() !== day) {
    return null;
  }
  return d;
}

export function toLocalIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function formatDatePtAo(date: Date): string {
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export interface RupeDeadlineResult {
  valid: boolean;
  deadlineFormatted: string;
  deadlineIso: string;
  status: 'within' | 'last_day' | 'expired';
  statusLabel: string;
  remainingBusinessDays: number;
  holidaysSkipped: number;
}

export function calculateRupeDeadline(
  infractionDateIso: string,
  todayOverride?: Date
): RupeDeadlineResult {
  const start = parseLocalIsoDate(infractionDateIso);
  if (!start) {
    return {
      valid: false,
      deadlineFormatted: '--/--/----',
      deadlineIso: '',
      status: 'within',
      statusLabel: 'Selecione uma data válida',
      remainingBusinessDays: 0,
      holidaysSkipped: 0,
    };
  }

  let businessDaysAdded = 0;
  let holidaysSkipped = 0;
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());

  while (businessDaysAdded < 15) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    const key = `${pad2(cursor.getMonth() + 1)}-${pad2(cursor.getDate())}`;
    if (day !== 0 && day !== 6 && ANGOLA_FIXED_HOLIDAYS.has(key)) {
      holidaysSkipped += 1;
    } else if (day !== 0 && day !== 6) {
      businessDaysAdded += 1;
    }
  }

  const now = todayOverride ?? new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let remainingBusinessDays = 0;
  if (today.getTime() === cursor.getTime()) {
    remainingBusinessDays = 0;
  } else if (today.getTime() < cursor.getTime()) {
    const walk = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    while (walk < cursor) {
      walk.setDate(walk.getDate() + 1);
      if (isAngolanBusinessDay(walk)) {
        remainingBusinessDays += 1;
      }
    }
  } else {
    const walk = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate());
    while (walk < today) {
      walk.setDate(walk.getDate() + 1);
      if (isAngolanBusinessDay(walk)) {
        remainingBusinessDays -= 1;
      }
    }
  }

  let status: 'within' | 'last_day' | 'expired' = 'within';
  let statusLabel = 'Dentro do Prazo Voluntário';

  if (today.getTime() === cursor.getTime()) {
    status = 'last_day';
    statusLabel = 'Último Dia do Prazo Voluntário';
  } else if (today.getTime() > cursor.getTime()) {
    status = 'expired';
    statusLabel = 'Prazo Voluntário Expirado';
  }

  return {
    valid: true,
    deadlineFormatted: formatDatePtAo(cursor),
    deadlineIso: toLocalIsoDate(cursor),
    status,
    statusLabel,
    remainingBusinessDays,
    holidaysSkipped,
  };
}

export function formatKwanzas(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? '-' : '';
  const digits = String(Math.abs(rounded));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  return `${sign}${grouped} Kz`;
}
