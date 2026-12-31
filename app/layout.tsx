import type { ReactNode } from 'react';
import { Suspense } from 'react';
import '../src/index.css';
import { Providers } from '../src/Providers.tsx';

export const metadata = { title: 'CaterPro', description: 'Book catering and pay after your event.' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body><Suspense><Providers>{children}</Providers></Suspense></body>
    </html>
  );
}
