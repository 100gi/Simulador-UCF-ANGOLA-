import MultaCertaApp from '@/components/MultaCertaApp';
import { getSiteUrl } from '@/lib/seo';

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'MultaCerta AO — Simulador UCF Angola',
        ...(siteUrl ? { url: siteUrl } : {}),
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        inLanguage: 'pt-AO',
        description:
          'Calculadora de multas de trânsito e emolumentos em UCF e Kwanzas segundo o Código de Estrada de Angola, verificação de documentos obrigatórios (Art. 83.º), radar de prazos RUPE e simulador de exame de condução.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'AOA',
        },
      },
      {
        '@type': 'FAQPage',
        inLanguage: 'pt-AO',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Como funciona a Unidade de Correcção Fiscal (UCF) em Angola?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'A UCF (Lei n.º 12/96) serve como unidade base para calcular coimas do Código de Estrada e taxas de Registos e Notariado em Angola, convertendo o número de UCF pelo valor unitário em Kwanzas.',
            },
          },
          {
            '@type': 'Question',
            name: 'Qual é o prazo para pagamento voluntário da multa via RUPE?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Após a notificação do auto de transgressão, o condutor dispõe normalmente de 15 dias úteis para efetuar o pagamento voluntário da coima através da Referência Única de Pagamento ao Estado (RUPE).',
            },
          },
          {
            '@type': 'Question',
            name: 'Como funciona a regra das 48 horas na Operação Stop em Angola?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Caso não porte um documento válido no momento da fiscalização, o Art. 83.º do Código de Estrada permite apresentar os documentos válidos num posto da DTSER ou Polícia Nacional no prazo legal de 48 horas.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <MultaCertaApp />
    </>
  );
}
