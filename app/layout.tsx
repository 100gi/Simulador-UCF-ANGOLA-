import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Outfit, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import PopunderGate from '@/components/PopunderGate';
import { getGoogleSiteVerification, getSiteUrl } from '@/lib/seo';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-redhat-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const siteUrl = getSiteUrl();
  const googleVerification = getGoogleSiteVerification();

  return {
    ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
    title: 'MultaCerta AO — Simulador UCF, RUPE e Teste de Condução',
    description:
      'Calcule coimas em UCF e Kwanzas no Código de Estrada de Angola, acompanhe prazos RUPE, consulte direitos na Operação Stop e pratique o teste de condução.',
    keywords: [
      'Simulador UCF Angola',
      'Multas de trânsito Angola',
      'Código de Estrada Angola',
      'Conversor UCF Kwanzas',
      'Prazo RUPE multa',
      'Regra das 48 horas trânsito Angola',
      'Operação Stop Angola direitos',
      'Teste de condução Angola',
      'Exame de código Angola',
      'Registos e Notariado UCF',
      'MultaCerta AO',
    ],
    authors: [{ name: 'MultaCerta AO' }],
    creator: 'MultaCerta AO',
    publisher: 'MultaCerta AO',
    alternates: {
      canonical: '/',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    ...(googleVerification
      ? {
          verification: {
            google: googleVerification,
          },
        }
      : {}),
    openGraph: {
      title: 'MultaCerta AO — Simulador UCF, RUPE e Teste de Condução',
      description:
        'Simule coimas de trânsito em UCF e Kwanzas, verifique documentos obrigatórios do Art. 83.º, acompanhe prazos RUPE e treine para o exame de condução em Angola.',
      type: 'website',
      locale: 'pt_AO',
      siteName: 'MultaCerta AO',
      url: '/',
      images: [
        {
          url: '/og-cover.jpg',
          width: 1200,
          height: 675,
          alt: 'MultaCerta AO — Guia do Condutor e Simulador UCF em Angola',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'MultaCerta AO — Simulador UCF, RUPE e Teste de Condução',
      description:
        'Simulador de coimas em UCF, prazos RUPE, direitos na Operação Stop e exame de condução para condutores em Angola.',
      images: ['/og-cover.jpg'],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-AO"
      suppressHydrationWarning
      className={`dark ${outfit.variable} ${plusJakarta.variable} ${redHatMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-canvas text-ink font-sans antialiased min-h-screen selection:bg-amber-500/25 selection:text-ink transition-colors duration-200"
      >
        <PopunderGate />
        {children}
      </body>
    </html>
  );
}
