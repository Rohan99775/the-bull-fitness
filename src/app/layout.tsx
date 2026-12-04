import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Bull Fitness Centre — Chanakyapuri, Sehore | Strength, Cardio & Student Gym',
  description:
    'Train on heavy-duty biomechanic machines with certified floor coaches in Chanakyapuri, Sehore. Dedicated Women’s Gym Batches, Zumba & Yoga, and exclusive Student Discounts.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-crimson selection:text-white">{children}</body>
    </html>
  );
}
