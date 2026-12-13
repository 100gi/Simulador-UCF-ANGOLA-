import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import PopunderGate from '@/components/PopunderGate';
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

export const metadata: Metadata = {
  title: 'MultaCerta AO — Simulador UCF, Documentos & Prazos RUPE',
  description:
    'Calcule coimas de trânsito em UCF e Kwanzas segundo o Código de Estrada de Angola, verifique os documentos obrigatórios (Art. 83.º) e estime o prazo voluntário RUPE.',
  openGraph: {
    title: 'MultaCerta AO — Simulador UCF, Documentos & Prazos RUPE',
    description:
      'Calcule coimas de trânsito em UCF e Kwanzas segundo o Código de Estrada de Angola, verifique os documentos obrigatórios e estime o prazo voluntário RUPE.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MultaCerta AO — Simulador UCF, Documentos & Prazos RUPE',
    description:
      'Simulador de coimas em UCF, checklist de documentos e calculadora de prazos RUPE para condutores em Angola.',
  },
};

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
