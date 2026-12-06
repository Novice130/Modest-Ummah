import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { SessionShell } from '@/components/providers/session-shell';
import { PageViewTracker } from '@/components/analytics/page-view-tracker';
import './globals.css';

// Storefront: serif for headings and product names, sans for everything else.
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-cormorant',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables go on the html element: Tailwind's theme variables live on :root and
    // must resolve there (tests/font-wiring.test.ts).
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <Suspense fallback={null}>
            <SessionShell>{children}</SessionShell>
            <PageViewTracker />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
