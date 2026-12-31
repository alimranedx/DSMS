'use client';

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';

export default function PortalIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  const { me, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && me) {
      router.replace(`/${locale}${me.defaultDashboard}`);
    }
  }, [loading, me, locale, router]);

  return null;
}
