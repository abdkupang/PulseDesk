import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/providers';
import { Toaster } from 'react-hot-toast';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: { default: 'PulseDesk — AI Workspace', template: '%s | PulseDesk' },
  description: 'The all-in-one AI-powered workspace for modern software teams. Project management, invoicing, client portal, and AI assistant in one platform.',
  keywords: ['project management', 'AI workspace', 'kanban', 'invoicing', 'productivity'],
  authors: [{ name: 'PulseDesk' }],
  openGraph: {
    type: 'website',
    title: 'PulseDesk — AI Workspace',
    description: 'Ship faster, collaborate smarter.',
    siteName: 'PulseDesk',
  },
  twitter: { card: 'summary_large_image', title: 'PulseDesk', description: 'AI Workspace' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${syne.variable} ${dmSans.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#13131e',
                color: '#f0f0ff',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#34d399', secondary: '#13131e' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#13131e' } },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
