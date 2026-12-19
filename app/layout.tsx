import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { WorkspaceProvider } from '@/components/workspace-provider';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'TraceDeck — Build Skills. Track Progress. Prove Your Potential.',
  description:
    'Personal cybersecurity, learning, career, and productivity operating system. Organize roadmaps, record practical labs, maintain technical notes, and showcase your portfolio.',
  openGraph: {
    title: 'TraceDeck',
    description:
      'Personal cybersecurity, learning, career, and productivity operating system.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TraceDeck',
    description:
      'Personal cybersecurity, learning, career, and productivity operating system.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen antialiased">
        <WorkspaceProvider>{children}</WorkspaceProvider>
      </body>
    </html>
  );
}
