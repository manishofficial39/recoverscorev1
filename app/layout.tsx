import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500', '600'] });

export const metadata: Metadata = {
  title: {
    default: 'RecoverScore — The Credit Rating System for Ransomware Recoverability',
    template: '%s — RecoverScore',
  },
  description:
    'Can you actually recover from ransomware? 20 questions. 15 minutes. Your AAA-to-D ransomware recovery readiness score — free.',
  keywords: [
    'ransomware recovery',
    'cyber resilience assessment',
    'recovery readiness rating',
    'backup testing',
    'disaster recovery',
    'incident response',
    'NIST CSF',
    'ISO 27001',
    'DORA compliance',
  ],
  metadataBase: new URL('https://recoverscore.com'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://recoverscore.com',
    siteName: 'RecoverScore',
    title: 'RecoverScore — Can You Actually Recover from Ransomware?',
    description: '20 questions. 15 minutes. Your AAA-to-D recovery readiness score — free.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'RecoverScore' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RecoverScore — Can You Actually Recover from Ransomware?',
    description: '20 questions. 15 minutes. Your AAA-to-D recovery readiness score — free.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full ${dmSans.variable} ${mono.variable}`}>
      <body className="h-full bg-[var(--rs-surface)] text-[var(--rs-text-primary)] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
