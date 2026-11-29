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
      <body className="min-h-screen flex flex-col fond-mur">
        {/* Éclaboussures de peinture en arrière-plan, sur toutes les pages */}
        <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <img src="/da/splash-jaune.svg" alt="" className="absolute -left-24 top-[12%] w-[340px] opacity-25 rounded-none" />
          <img src="/da/splash-cyan.svg" alt="" className="absolute -right-20 top-[30%] w-[300px] opacity-20 rounded-none" />
          <img src="/da/splash-orange.svg" alt="" className="absolute left-[38%] -bottom-24 w-[320px] opacity-20 rounded-none" />
          <img src="/da/splash-rose.svg" alt="" className="absolute right-[18%] -top-20 w-[220px] opacity-20 rounded-none" />
        </div>
        <Header />
        <div className="flex-grow">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
