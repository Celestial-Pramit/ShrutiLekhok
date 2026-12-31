export interface VerifiedSource {
  title: string;
  titleBn: string;
  publisher: string;
  date: string;
  url: string;
  summary: string;
  summaryBn: string;
  category: "official" | "law_data" | "news";
}

export const OFFICIAL_RESOURCES = {
  policyTitle:
    "Public and Class Examination Scribe Service Policy 2025 (including Schedule 2)",
  policyTitleBn:
    "পাবলিক ও শ্রেণি পরীক্ষায় শ্রুতিলেখক-এর সেবা গ্রহণ সংক্রান্ত নীতিমালা ২০২৫",
  issuingAuthority:
    "Ministry of Education, Secondary and Higher Education Division, Bangladesh",
  issuingAuthorityBn:
    "মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ, শিক্ষা মন্ত্রণালয়, বাংলাদেশ",
  policyDate: "2025-12-10",
  officialPdfUrl:
    "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
  lastVerifiedDate: "2026-12-31",
  verificationNote:
    "ShrutiLekhok links to official sources only and never generates, pre-fills, or submits government applications.",
} as const;

export const VERIFIED_SOURCES: readonly VerifiedSource[] = [
  // 1. Official Government & Education Boards
  {
    category: "official",
    title: "Scribe Service Policy 2025 (Full PDF + Schedule 1 & 2)",
    titleBn: "শ্রুতিলেখক সেবা নীতিমালা ২০২৫ (মূল পিডিএফ ও তফসিল ১–২)",
    publisher: "Dhaka Education Board / Ministry of Education",
    date: "2025-12-22",
    url: "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
    summary:
      "Primary 8-page scanned Bengali circular covering eligibility, Schedule 1 ceilings, 25% extra time, offline computer rules, and Schedule 2 form with 9 attachments.",
    summaryBn:
      "৮ পৃষ্ঠার মূল সরকারি পরিপত্র — যোগ্যতা, তফসিল ১ সীমা, ২৫% অতিরিক্ত সময়, কম্পিউটার নিয়ম এবং ৯টি সংযুক্তিসহ তফসিল ২ ফরম।",
  },
  {
    category: "official",
    title: "Secondary and Higher Education Division (SHED)",
    titleBn: "মাধ্যমিক ও উচ্চ শিক্ষা বিভাগ (শিক্ষা মন্ত্রণালয়)",
    publisher: "Government of Bangladesh",
    date: "Ongoing",
    url: "https://shed.gov.bd/",
    summary: "Issuing ministry portal for national education circulars and policy updates.",
    summaryBn: "জাতীয় শিক্ষা পরিপত্র ও নীতিমালা আপডেটের মূল মন্ত্রণালয় পোর্টাল।",
  },
  {
    category: "official",
    title: "Board of Intermediate and Secondary Education, Dhaka",
    titleBn: "মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা বোর্ড, ঢাকা",
    publisher: "Dhaka Education Board",
    date: "Ongoing",
    url: "https://dhakaeducationboard.gov.bd/",
    summary: "Official board portal publishing examination notices and implementation letters.",
    summaryBn: "পরীক্ষা সংক্রান্ত বিজ্ঞপ্তি ও বাস্তবায়ন চিঠির অফিশিয়াল বোর্ড পোর্টাল।",
  },

  // 2. Legal Framework & National Data
  {
    category: "law_data",
    title: "Rights and Protection of Persons with Disabilities Act, 2013",
    titleBn: "প্রতিবন্ধী ব্যক্তির অধিকার ও সুরক্ষা আইন, ২০১৩",
    publisher: "Ministry of Law (bdlaws.minlaw.gov.bd)",
    date: "2013",
    url: "https://bdlaws.minlaw.gov.bd/act-1126.html",
    summary:
      "Referenced by Policy §3 (Reasonable Accommodation) and §12(1) (Suborna Nagorik ID). Note: portal occasionally loads slowly.",
    summaryBn:
      "নীতিমালার ধারা ৩ (সংগতিপূর্ণ বন্দোবস্ত) ও ধারা ১২(১) (সুবর্ণ নাগরিক কার্ড) এই আইনের ওপর ভিত্তি করে।",
  },
  {
    category: "law_data",
    title: "National District Directory (64 Districts)",
    titleBn: "জাতীয় জেলা তালিকা (৬৪ জেলা)",
    publisher: "bangladesh.gov.bd",
    date: "Ongoing",
    url: "https://bangladesh.gov.bd/views/district-list/",
    summary: "Official source for the 64 district names used in the heatmap (availability bands are synthetic).",
    summaryBn: "হিটম্যাপের ৬৪ জেলার অফিশিয়াল নাম (উপলব্ধতার ব্যান্ডগুলো সিন্থেটিক/প্রতীকী)।",
  },
  {
    category: "law_data",
    title: "UN SDG 10 — Target 10.2 (Reduced Inequalities)",
    titleBn: "জাতিসংঘ SDG 10 — লক্ষ্যমাত্রা ১০.২ (বৈষম্য হ্রাস)",
    publisher: "United Nations",
    date: "Ongoing",
    url: "https://sdgs.un.org/goals/goal10",
    summary: "Global framework promoting inclusive social and educational participation.",
    summaryBn: "বৈষম্যমুক্ত ও অন্তর্ভুক্তিমূলক শিক্ষাগত অংশগ্রহণের বৈশ্বিক কাঠামো।",
  },

  // 3. Verified News Coverage (Dec 2025 – Jan 2026)
  {
    category: "news",
    title: "Govt introduces standardized policy on use of scribes",
    titleBn: "শ্রুতিলেখক ব্যবহারে সরকারের অভিন্ন নীতিমালা চালু",
    publisher: "Dhaka Tribune",
    date: "2026-01",
    url: "https://www.dhakatribune.com/bangladesh/education/400805/govt-introduces-standardized-policy-on-use-of",
    summary: "Reports on the unified national policy replacing fragmented board rules and 15 min/hr extra time.",
    summaryBn: "বিভিন্ন বোর্ডের ভিন্ন নিয়মের বদলে অভিন্ন নীতিমালা ও ঘণ্টায় ১৫ মিনিট অতিরিক্ত সময়ের প্রতিবেদন।",
  },
  {
    category: "news",
    title: "Uniform scribe service policy coverage",
    titleBn: "পাবলিক ও শ্রেণি পরীক্ষায় শ্রুতিলেখক নীতিমালা প্রতিবেদন",
    publisher: "The Business Standard (Bangla)",
    date: "2025-12",
    url: "https://www.tbsnews.net/bangla/bangladesh/news-details-437746",
    summary: "Explains the background and rollout of the unified 2025 scribe guidelines.",
    summaryBn: "২০২৫ সালের অভিন্ন শ্রুতিলেখক নীতিমালার পটভূমি ও বাস্তবায়ন বিশ্লেষণ।",
  },
  {
    category: "news",
    title: "National reporting on scribe eligibility & seating",
    titleBn: "শ্রুতিলেখকের সংজ্ঞা, নিচতলার আসন ও সুবর্ণ নাগরিক কার্ড প্রতিবেদন",
    publisher: "Bangladesh Sangbad Sangstha (BSS)",
    date: "2025-12",
    url: "https://www.bssnews.net/bangla/national/267425",
    summary: "Covers scribe definition, ground-floor seating, and Suborna Nagorik Card proof.",
    summaryBn: "শ্রুতিলেখকের সংজ্ঞা, নিচতলায় আসন ব্যবস্থা ও সুবর্ণ নাগরিক কার্ড সংক্রান্ত প্রতিবেদন।",
  },
  {
    category: "news",
    title: "Scribe policy news report",
    titleBn: "শ্রুতিলেখক নীতিমালা ও অতিরিক্ত সময় সংবাদ",
    publisher: "Prothom Alo",
    date: "2025-12",
    url: "https://www.prothomalo.com/chakri/chakri-news/b18rxqylal",
    summary: "Bangla news report covering the standardized scribe service framework.",
    summaryBn: "অভিন্ন শ্রুতিলেখক সেবা কাঠামো নিয়ে প্রথম আলোর প্রতিবেদন।",
  },
] as const;
