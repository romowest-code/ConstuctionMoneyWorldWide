import type { Metadata } from 'next';
import { LanguageProvider } from '@/i18n';
import './globals.css';

export const metadata: Metadata = {
  title: 'BuildFlow - AI Estimate Generation',
  description: 'Construction estimate management with AI-powered estimate generation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
