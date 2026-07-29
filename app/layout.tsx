import type { Metadata, Viewport } from 'next';
import './globals.css'; // Global styles
import { ThemeProvider } from '@/lib/theme-context';

export const metadata: Metadata = {
  title: 'VannieJay Content Studio | Automated Real Estate Marketing',
  description: 'AI-powered media studio for Nigerian real estate marketers that repurposes property descriptions, photos, and eFliers into branded marketing assets.',
  manifest: '/manifest.json',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  appleWebApp: {
    capable: true,
    title: 'VannieJay Studio',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A2540',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased selection:bg-indigo-600 selection:text-white">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

