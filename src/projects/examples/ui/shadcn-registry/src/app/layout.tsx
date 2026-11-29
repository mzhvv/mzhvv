import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './index.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin', 'cyrillic'],
});

export const metadata: Metadata = {
  title: 'mzhvv UI',
  description: 'Реестр компонентов и блоков mzhvv для shadcn CLI',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
