import type { Metadata } from 'next';
import type { Locale } from '@ais/shared';
import {
  AdmissionInteractiveView,
  type PublicClassOption,
  type PublicFacility,
  type PublicFeeItem,
  type PublicInfoSection,
} from '@/components/admission-interactive-view';
import { OnlineAdmissionForm } from '@/components/online-admission-form';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface PublicAdmissionsPayload {
  classes: PublicClassOption[];
  feeItems: PublicFeeItem[];
  facilities: PublicFacility[];
  infoSections: PublicInfoSection[];
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const isBn = raw === 'bn';
  return {
    title: isBn
      ? 'ভর্তি ফি, বই-খাতা, সুবিধাসমূহ ও নিয়মাবলি'
      : 'Admission Fees, Books, Facilities & Guide',
    description: isBn
      ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলের ভর্তি ফি, সেশন চার্জ, মাসিক বেতন, বই-খাতা, শিক্ষা সফর, ক্লাস পার্টি ও সকল সুবিধাসমূহ।'
      : 'Dynamic admission fee breakdown, session charge, monthly tuition, books & notebooks, study tour, class parties, and campus facilities at Advance International School.',
  };
}

async function fetchAdmissions(): Promise<PublicAdmissionsPayload> {
  try {
    const res = await fetch(`${API_URL}/public/admissions`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error('Failed');
    return (await res.json()) as PublicAdmissionsPayload;
  } catch {
    return { classes: [], feeItems: [], facilities: [], infoSections: [] };
  }
}

export default async function AdmissionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const data = await fetchAdmissions();

  return (
    <>
      <AdmissionInteractiveView
        locale={locale}
        classes={data.classes}
        feeItems={data.feeItems}
        facilities={data.facilities}
        infoSections={data.infoSections}
      />
      <OnlineAdmissionForm locale={locale} classes={data.classes} />
    </>
  );
}
