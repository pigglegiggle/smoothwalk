import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Providers from './providers';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'SmoothWalk | Bangkok Accessibility Map',
  description:
    'Report, review, and prioritize sidewalk accessibility issues across Bangkok.',
  keywords: ['Bangkok', 'accessibility', 'sidewalks', 'civic tech', 'mapping'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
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
      <body className="min-h-screen bg-background text-foreground antialiased font-sans">
        <AntdRegistry>
          <Providers>
            <Navbar />
            <main className="min-h-[calc(100vh-116px)]">{children}</main>
            <Footer />
          </Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
