import type { Locale } from './constants';

export const messages = {
  en: {
    schoolName: 'Advance International School',
    tagline: 'Play to Class 5 · Bangla & English Version',
    nav: {
      home: 'Home',
      academics: 'Versions & Classes',
      admission: 'Admission',
      notices: 'Notices',
      contact: 'Contact',
      portalLogin: 'Portal Login',
      parentRegister: 'Parent Register',
    },
    hero: {
      badge: 'Admissions Open · Academic Year 2027',
      title: 'Nurturing Curious Young Minds from Play to Class 5',
      subtitle:
        'A caring, bilingual kindergarten and primary school in Bangladesh offering both Bangla Version and English Version with modern digital parent connectivity.',
      ctaPrimary: 'Admission Information',
      ctaSecondary: 'Go to School Portal',
    },
    versions: {
      banglaTitle: 'Bangla Version',
      banglaDesc:
        'NCTB-aligned foundational curriculum in Bangla with strong focus on language, mathematics, creativity, ethics, and joyful early learning.',
      englishTitle: 'English Version',
      englishDesc:
        'NCTB curriculum delivered in English medium instruction, helping young learners build confident English communication alongside Bangla heritage.',
    },
    portal: {
      switchRole: 'Switch Workspace',
      logout: 'Sign Out',
      accessDeniedTitle: 'Access Denied',
      accessDeniedDesc: 'You do not have permission to view this page.',
      parentControlTitle: 'Parent Control · Student Portal',
      rolesTitle: 'Roles & Permissions (RBAC)',
      linkQueueTitle: 'Parent Link Verification Queue',
      studentWelcome: 'Welcome to My Learning Corner',
    },
  },
  bn: {
    schoolName: 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল',
    tagline: 'প্লে থেকে ৫ম শ্রেণি · বাংলা ও ইংরেজি ভার্সন',
    nav: {
      home: 'হোম',
      academics: 'ভার্সন ও শ্রেণি',
      admission: 'ভর্তি তথ্য',
      notices: 'নোটিশ',
      contact: 'যোগাযোগ',
      portalLogin: 'পোর্টাল লগইন',
      parentRegister: 'অভিভাবক রেজিস্ট্রেশন',
    },
    hero: {
      badge: 'ভর্তি চলছে · শিক্ষাবর্ষ ২০২৭',
      title: 'প্লে থেকে ৫ম শ্রেণি পর্যন্ত আপনার সন্তানের সুন্দর ভবিষ্যতের প্রথম ধাপ',
      subtitle:
        'বাংলাদেশি শিক্ষাব্যবস্থায় বাংলা ও ইংরেজি—উভয় ভার্সনেই যত্নশীল পাঠদান, নৈতিক শিক্ষা এবং আধুনিক ডিজিটাল অভিভাবক সংযোগসহ একটি আদর্শ কিন্ডারগার্টেন ও প্রাথমিক বিদ্যালয়।',
      ctaPrimary: 'ভর্তির তথ্য জানুন',
      ctaSecondary: 'স্কুল পোর্টালে যান',
    },
    versions: {
      banglaTitle: 'বাংলা ভার্সন',
      banglaDesc:
        'এনসিটিবি অনুমোদিত বাংলা মাধ্যম পাঠ্যক্রম—ভাষা, গণিত, সৃজনশীলতা ও নৈতিক শিক্ষার ওপর বিশেষ গুরুত্ব।',
      englishTitle: 'ইংরেজি ভার্সন',
      englishDesc:
        'ইংরেজি মাধ্যমে এনসিটিবি পাঠ্যক্রম—বাংলা সংস্কৃতির পাশাপাশি আত্মবিশ্বাসী ইংরেজি যোগাযোগ দক্ষতা গঠন।',
    },
    portal: {
      switchRole: 'ওয়ার্কস্পেস পরিবর্তন',
      logout: 'লগআউট',
      accessDeniedTitle: 'অ্যাক্সেস অনুমোদিত নয়',
      accessDeniedDesc: 'এই পেজটি দেখার অনুমতি আপনার অ্যাকাউন্টে নেই।',
      parentControlTitle: 'প্যারেন্ট কন্ট্রোল · স্টুডেন্ট পোর্টাল',
      rolesTitle: 'রোল ও পারমিশন (RBAC)',
      linkQueueTitle: 'অভিভাবক লিংক ভেরিফিকেশন কিউ',
      studentWelcome: 'আমার পড়াশোনার জগতে স্বাগতম',
    },
  },
} as const;

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.en;
}
