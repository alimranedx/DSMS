import type { Metadata } from 'next';
import type { Locale } from '@ais/shared';
import { AuthProvider } from '@/components/auth-provider';
import { PortalShell } from '@/components/portal-shell';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';

  return (
    <AuthProvider>
      <PortalShell locale={locale}>{children}</PortalShell>
    </AuthProvider>
  );
}
