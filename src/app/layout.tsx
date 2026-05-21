import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Smooth City | Civic Accessibility & Infrastructure Intelligence',
  description:
    'A crowdsourced mapping platform to report, analyze, and prioritize hidden urban mobility obstacles for wheelchair users, elderly, visually impaired, and pedestrians.',
  keywords: [
    'urban planning',
    'accessibility',
    'civic tech',
    'disability rights',
    'smart city',
    'infrastructure',
    'pedestrian safety',
  ],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground antialiased font-sans">
        <Navbar />
        <main className="flex-grow animate-fade-in">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
