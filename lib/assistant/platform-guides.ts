/**
 * Verified ShrutiLekhok platform workflow guides (bilingual EN + BN).
 * Strictly describes implemented application workflows — never official policy
 * claims or government approval guarantees.
 */

export interface PlatformGuide {
  id: string;
  pattern: RegExp;
  en: string;
  bn: string;
}

export const PLATFORM_GUIDES: readonly PlatformGuide[] = [
  {
    id: "invite_scribe",
    pattern:
      /\b(how do i invite|how to invite|invite a scribe|kivabe invite|scribe invite)\b|(কীভাবে আমন্ত্রণ|কিভাবে আমন্ত্রণ)/i,
    en: "To invite a scribe: open your exam plan at /student/plans/[id], complete all exam sessions and mark the schedule complete, go to Find Scribes (/student/plans/[id]/matches), review eligible verified candidates, and send a private PRIMARY or optional BACKUP invitation.",
    bn: "শ্রুতিলেখককে আমন্ত্রণ জানাতে: /student/plans/[id] পাতায় আপনার পরীক্ষার প্ল্যান খুলুন, সব সেশন যোগ করে সময়সূচি সম্পন্ন হিসেবে চিহ্নিত করুন, তারপর Find Scribes (/student/plans/[id]/matches) থেকে যোগ্য ও যাচাইকৃত শ্রুতিলেখককে ব্যক্তিগতভাবে PRIMARY অথবা ঐচ্ছিক BACKUP আমন্ত্রণ পাঠান।",
  },
  {
    id: "find_backup",
    pattern:
      /\b(backup scribe|find a backup|how.{0,15}backup|bikolpo)\b|(বিকল্প শ্রুতিলেখক)/i,
    en: "A backup scribe is optional. From your exam plan's Find Scribes page (/student/plans/[id]/matches), select the BACKUP slot to see eligible verified scribes who opted in as backup willing. Each nomination receives an independent response and student-reported authority decision.",
    bn: "বিকল্প (Backup) শ্রুতিলেখক নেওয়া ঐচ্ছিক। আপনার পরীক্ষার প্ল্যানের Find Scribes পাতা (/student/plans/[id]/matches) থেকে BACKUP স্লট বেছে নিলে যাঁরা বিকল্প হিসেবে কাজ করতে ইচ্ছুক এমন যোগ্য ও যাচাইকৃত শ্রুতিলেখকদের দেখতে পাবেন। প্রতিটি নমিনেশনের সম্মতি ও কর্তৃপক্ষের সিদ্ধান্ত আলাদাভাবে ট্র্যাক করা হয়।",
  },
  {
    id: "create_plan",
    pattern:
      /\b(create.{0,12}exam plan|make.{0,12}plan|new plan|start.{0,12}plan|plan kivabe)\b|(পরীক্ষার প্ল্যান তৈরি|প্ল্যান তৈরি)/i,
    en: "To create an exam plan, sign in as a Student, open My Exam Plan (/student), select /student/plans/new, enter your candidate level, exam type/name, authority, district, and exam session intervals (including any planned extra minutes), then mark the schedule complete.",
    bn: "পরীক্ষার প্ল্যান তৈরি করতে শিক্ষার্থী হিসেবে সাইন ইন করে My Exam Plan (/student) থেকে /student/plans/new পাতায় যান। পরীক্ষার্থীর স্তর, পরীক্ষার নাম/ধরন, কর্তৃপক্ষ, জেলা এবং সেশনের সময়সূচি (অতিরিক্ত সময়সহ) দিয়ে সময়সূচি সম্পন্ন করুন।",
  },
  {
    id: "become_scribe",
    pattern:
      /\b(become a scribe|register as a scribe|join as a scribe|scribe hote chai)\b|(শ্রুতিলেখক হতে চাই|নিবন্ধন)/i,
    en: "To volunteer as a scribe: create an account selecting the Scribe role at /auth/sign-up, complete your profile at /scribe/profile (education level, district, languages, subjects, skills, backup willingness), add availability windows at /scribe/availability, and request in-person platform verification.",
    bn: "শ্রুতিলেখক হিসেবে যুক্ত হতে /auth/sign-up থেকে Scribe অ্যাকাউন্ট খুলুন। এরপর /scribe/profile পাতায় শিক্ষাগত যোগ্যতা, জেলা, ভাষা, বিষয় ও দক্ষতা পূরণ করুন, /scribe/availability-তে ফাঁকা সময় যোগ করুন এবং ইন-পার্সন প্ল্যাটফর্ম ভেরিফিকেশনের অনুরোধ করুন।",
  },
  {
    id: "update_availability",
    pattern:
      /\b(update.{0,12}availability|add.{0,12}availability|change.{0,12}availability|availability window)\b|(ফাঁকা সময়|সময় পরিবর্তন|সময় পরিবর্তন)/i,
    en: "Scribes can add, update, or remove district availability windows at /scribe/availability. Each window uses ISO timestamps with exclusive end times; a student's full exam session plus planned extra minutes must fit within a single window in that district.",
    bn: "শ্রুতিলেখকরা /scribe/availability পাতায় জেলার ফাঁকা সময় যোগ, পরিবর্তন বা মুছে ফেলতে পারেন। শিক্ষার্থীর পুরো সেশন (অতিরিক্ত সময়সহ) একই জেলার একটি ফাঁকা সময়ের মধ্যে পড়তে হবে।",
  },
  {
    id: "contact_confirmed",
    pattern:
      /\b(when can i contact|contact a confirmed|reveal contact|whatsapp rule)\b|(যোগাযোগ করতে|কখন নম্বর)/i,
    en: "Before confirmation, use private in-app messaging (/messages/[conversationId]). Phone/WhatsApp contact can be revealed only after the scribe accepts, the student confirms the nomination, and both parties have enabled contact consent. Cancelling or replacing revokes future contact access.",
    bn: "কনফার্ম করার আগে শুধু অ্যাপের ভেতরের ব্যক্তিগত মেসেজিং (/messages/[conversationId]) ব্যবহার করুন। শ্রুতিলেখক গ্রহণ করার পর শিক্ষার্থী কনফার্ম করলে এবং উভয়ের সম্মতি থাকলেই কেবল ফোন/হোয়াটসঅ্যাপ নম্বর দেখা যাবে। বাতিল বা পরিবর্তন করলে ভবিষ্যতে নম্বর দেখার অনুমতি বন্ধ হয়ে যায়।",
  },
  {
    id: "report_problem",
    pattern:
      /\b(report a problem|report a message|report abuse|flag message|moderation)\b|(সমস্যা রিপোর্ট|অভিযোগ)/i,
    en: "To report a problem inside a conversation, report the specific message once with a reason (SPAM, HARASSMENT, CONTACT_SHARING, SAFETY, or OTHER) and an optional non-sensitive note. You can also block the thread at any time; admins review reports without reading private chat transcripts.",
    bn: "কোনো কথোপকথনে সমস্যা হলে নির্দিষ্ট মেসেজটি কারণসহ (SPAM, HARASSMENT, CONTACT_SHARING, SAFETY, বা OTHER) একবার রিপোর্ট করতে পারেন। যেকোনো সময় থ্রেডটি ব্লকও করা যাবে। অ্যাডমিনরা ব্যক্তিগত চ্যাট না পড়েই রিপোর্ট পর্যালোচনা করেন।",
  },
  {
    id: "share_impact",
    pattern:
      /\b(share.{0,12}impact|impact card|my impact|students helped|badge)\b|(ইমপ্যাক্ট কার্ড|ব্যাজ শেয়ার)/i,
    en: "Scribes can view their self-reported distinct student count and derived badge (starting at 1, 5, 10, 25, 50, and 100 students) via My Impact. Share cards include only the count, badge, and 'Based on student reports' label — never student names, locations, dates, or identifiers.",
    bn: "শ্রুতিলেখকরা My Impact-এ শিক্ষার্থী-রিপোর্টকৃত আলাদা শিক্ষার্থীর সংখ্যা ও ব্যাজ (১, ৫, ১০, ২৫, ৫০ ও ১০০ জনে) দেখতে পারেন। শেয়ার কার্ডে শুধু সংখ্যা, ব্যাজ ও 'Based on student reports' লেবেল থাকে — শিক্ষার্থীর নাম, স্থান বা কোনো পরিচয় থাকে না।",
  },
];

export function matchPlatformGuide(
  message: string,
  locale: "en" | "bn",
): string | null {
  const normalized = message.normalize("NFC");
  for (const guide of PLATFORM_GUIDES) {
    if (guide.pattern.test(normalized)) {
      return guide[locale];
    }
  }
  return null;
}
