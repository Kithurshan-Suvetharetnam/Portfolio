import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './admin/admin.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Developer Portfolio — Admin Console',
  description:
    'Dark-mode-only Next.js & PostgreSQL admin console for managing portfolio sections, projects, skills, and messages.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="admin">{children}</body>
    </html>
  );
}
