import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'papertrail', description: 'A personal notebook that stays yours.', icons: { icon: '/papertrail.png', apple: '/papertrail.png' } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
