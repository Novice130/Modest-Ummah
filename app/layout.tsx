import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, DM_Sans, Poppins, Inter } from 'next/font/google';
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

// Admin keeps its previous fonts. Not preloaded: the browser only fetches
// them when admin CSS (html:has([data-admin-theme])) actually uses them.
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
  preload: false,
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://modestummah.com'),
  title: {
    default: 'Modest Ummah | Abayas & Statement Jewellery',
    template: '%s | Modest Ummah',
  },
  description: 'Abayas and statement cubic-zirconia jewellery for the modern Muslim woman. Free US shipping over $75 and 30-day returns.',
  keywords: ['abaya', 'modest fashion', 'modest clothing', 'islamic fashion', 'cubic zirconia jewellery', 'necklace set', 'bridal jewellery set', 'bangles', 'bracelets'],
  authors: [{ name: 'Modest Ummah' }],
  creator: 'Modest Ummah',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: 'Modest Ummah',
    title: 'Modest Ummah | Abayas & Statement Jewellery',
    description: 'Abayas and statement jewellery for the modern Muslim woman.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Modest Ummah',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Modest Ummah',
    description: 'Abayas and statement jewellery for the modern Muslim woman.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  // Icons come from the file convention: app/icon.png, app/apple-icon.png.
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FCF8F6' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1116' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${cormorant.variable} ${dmSans.variable} ${poppins.variable} ${inter.variable} min-h-screen flex flex-col`}
      >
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
