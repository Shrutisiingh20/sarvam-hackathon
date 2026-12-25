import type { Metadata, Viewport } from 'next';
import { Baloo_2, Mukta } from 'next/font/google';
import './globals.css';
const display = Baloo_2({ subsets: ['devanagari', 'latin'], weight: ['600', '800'], variable: '--font-display' });
const body = Mukta({ subsets: ['devanagari', 'latin'], weight: ['400', '600', '700'], variable: '--font-mukta' });
export const metadata: Metadata = { title: 'Bol Bazaar · बोल बाज़ार', description: 'Har gali mein ek nayi bhasha. Learn Indian languages by talking your way through a 3D bazaar.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1 };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>; }
