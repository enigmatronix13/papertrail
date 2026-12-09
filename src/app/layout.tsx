import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Papertrail — a quiet place to write', description: 'A personal notebook that stays yours.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
