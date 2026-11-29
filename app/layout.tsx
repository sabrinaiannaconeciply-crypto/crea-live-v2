import './globals.css';
import type { Metadata } from 'next';
import { Permanent_Marker, Inter } from 'next/font/google';
import Header from './components/Header';
import Footer from './components/Footer';

// Police « marqueur / graffiti » pour les titres
const serif = Permanent_Marker({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
});

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Avenue des Créateurs',
  description:
    'La plateforme qui met les petits créateurs en lumière : boutiques et vidéos shoppables.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
