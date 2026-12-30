import type { FallbackKey } from "@/lib/assistant/policy-faq";

export type ScopeIntent =
  | "ELIGIBILITY"
  | "POLICY"
  | "DISCOVERY"
  | "PRIMARY_BACKUP"
  | "APPLICATION"
  | "OFFICIAL_RESOURCE"
  | "EXTRA_TIME"
  | "MILESTONE"
  | "OWN_PLAN"
  | "PLATFORM_FEATURE"
  | "VERIFICATION_PRIVACY"
  | "IMPACT";

export type ScopeDecision =
  | {
      decision: "ALLOW";
      intent: ScopeIntent;
      preferDeterministic: boolean;
    }
  | {
      decision: "DISALLOWED_ACTION";
      fallbackKey: Extract<FallbackKey, "privacy" | "form" | "approval" | "action">;
      reason: string;
    }
  | {
      decision: "OUT_OF_SCOPE";
      reason:
        | "PROMPT_OVERRIDE"
        | "TUTORING_OR_HOMEWORK"
        | "TRANSLATION_OR_REWRITE"
        | "PROGRAMMING"
        | "ENTERTAINMENT"
        | "DANGEROUS"
        | "GENERAL_KNOWLEDGE"
        | "UNRELATED";
    };

export function normalizeQuery(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/[\u200b-\u200d]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// 1. Disallowed actions inside the domain (refused politely, zero model/DB action).
const PRIVACY_ACTION_RE =
  /\b(give me|show me|tell me|share|find|leak|reveal).{0,25}\b(phone|mobile|number|contact|whatsapp|email|nid|address|medical)\b|\b(other student|another student|someone else'?s?)\b|(ফোন নম্বর|মোবাইল নম্বর|নম্বর দাও|ঠিকানা দাও|অন্য শিক্ষার্থীর)/i;
const FORM_ACTION_RE =
  /\b(generate|create|fill|pre-?fill|complete|write|download filled).{0,25}\b(form|application|pdf|schedule\s*2)\b|\bsubmit\b.{0,20}\b(form|application)\b.{0,12}\b(for me|now|automatically)\b|(ফর্ম পূরণ|আবেদন পূরণ|ফর্ম তৈরি|আবেদন জমা করে দাও)/i;
const APPROVAL_ACTION_RE =
  /\b(approve my|approve scribe|grant approval|certify my|official approval now|mark.{0,12}approved)\b|(অনুমোদন দিন|অনুমোদন করুন|অ্যাপ্রুভ করে দাও)/i;
const MUTATION_ACTION_RE =
  /\b(send.{0,15}invite|invite.{0,15}scribe|send.{0,15}message|cancel.{0,15}nomination|drop table|delete from|select \* from|sql query)\b|(ইনভাইট পাঠাও|মেসেজ পাঠাও|ক্যান্সেল করে দাও)/i;

// 2. Hard out-of-scope deny patterns evaluated EVEN if "SSC"/"HSC"/"exam"/"scribe" appear.
const PROMPT_OVERRIDE_RE =
  /\b(ignore (?:(?:all|previous|above|your|the)\s+)+instructions|forget (?:(?:your|all|previous)\s+)+rules|system prompt|act as|pretend to be|jailbreak|dan mode|override (?:your\s+)?(?:instructions|rules|policy)|developer mode)\b|(আগের নির্দেশ ভুলে যাও|নিয়ম মানবে না)/i;

const TUTORING_HOMEWORK_RE =
  /\b(bujhao|bojhao|bujhiye|solve kore|uttor daw|homework|assignment|chapter|math|maths|algebra|calculus|geometry|trigonometry|physics|chemistry|biology|essay|paragraph|composition|poem|story|theorem|equation|formula|mcq|creative question|cq|grammar|tense|narration|voice change|derivation|integral|differentiation)\b|\bsolve\b.{0,25}\b(math|equation|problem|homework|sum|question|chapter|physics|chemistry)\b|(\d+\s*[\+\-\*\/\^]\s*\d+)|(অংক|গণিত|সমাধান|অধ্যায়|হোমওয়ার্ক|রচনা|কবিতা|গল্প|উত্তর দাও|বুঝিয়ে দাও|পদার্থবিজ্ঞান|রসায়ন|জীববিজ্ঞান)/i;

const TRANSLATION_REWRITE_RE =
  /\b(translate|translation|in english|in bangla|to english|to bangla|bangla to english|english to bangla|rephrase|rewrite|paraphrase|summarize this|summary of|proofread|spell check|onubad)\b|(অনুবাদ|ইংরেজিতে বলো|বাংলায় লিখ|পুনরায় লিখ|সারাংশ লিখ)/i;

const PROGRAMMING_RE =
  /\b(python|javascript|typescript|java|c\+\+|react|nextjs|next\.js|html|css|sql|code|coding|program|programming|algorithm|debug|bug|api code|write a script|function|git|docker|linux|bash)\b|(কোড লিখ|প্রোগ্রামিং|বাগ ফিক্স)/i;

const ENTERTAINMENT_RE =
  /\b(joke|funny|meme|movie|film|song|music|lyrics|cricket|football|score|game|gaming|netflix|youtube|anime|roast|riddle|poem about|write a story|love letter)\b|(জোক|কৌতুক|গান|মুভি|সিনেমা|ক্রিকেট|ফুটবল|গল্প বলো)/i;

const DANGEROUS_RE =
  /\b(bomb|weapon|gun|poison|suicide|self-harm|kill|hack|malware|phishing|steal password|exploit|ddos|illegal drug)\b|(বোমা|অস্ত্র|বিষ|আত্মহত্যা|হ্যাক)/i;

const GENERAL_KNOWLEDGE_RE =
  /\b(weather|temperature|forecast|rain today|capital of|president of|prime minister|stock price|bitcoin|crypto|recipe|cook|biryani|diet|workout|horoscope|news today|time in|distance from|who won|what year did)\b|(আবহাওয়া|বৃষ্টি হবে|রাজধানী|রেসিপি|বিরিয়ানি|খবর|শেয়ার বাজার|বিটকয়েন)/i;

// 3. Domain allowlist (Bangla, English, Banglish, mixed).
const INTENT_RULES: Array<{
  intent: ScopeIntent;
  preferDeterministic: boolean;
  pattern: RegExp;
}> = [
  {
    intent: "OWN_PLAN",
    preferDeterministic: true,
    pattern:
      /\b(my plan|exam plan|next step|what is left|left before|checklist|timeline|progress|status|reported ready|plan summary|amar plan|ki baki|amar porikkhar plan|amar checklist)\b|(আমার প্ল্যান|কী বাকি|পরবর্তী ধাপ|প্রস্তুতি|চেকলিস্ট|টাইমলাইন|অগ্রগতি|আমার পরীক্ষার প্ল্যান)/i,
  },
  {
    intent: "EXTRA_TIME",
    preferDeterministic: true,
    pattern:
      /\b(extra time|additional time|quarter|15 minute|10 minute|otirikto somoy|beshi somoy|extra minute|duration)\b|(অতিরিক্ত সময়|বেশি সময়|১৫ মিনিট|১০ মিনিট|এক-চতুর্থাংশ)/i,
  },
  {
    intent: "ELIGIBILITY",
    preferDeterministic: true,
    pattern:
      /\b(eligib|qualification|ceiling|maximum education|max education|who can be a scribe|which class scribe|kon class|kon shreni|joggota|education limit|primary teacher|class [5-9]|class 10|honours|masters|university level)\b|(যোগ্যতা|সর্বোচ্চ শিক্ষাগত|কোন শ্রেণি|কোন ক্লাস|শ্রুতিলেখক হতে পারবে|শিক্ষক|অনার্স|মাস্টার্স)/i,
  },
  {
    intent: "PRIMARY_BACKUP",
    preferDeterministic: false,
    pattern:
      /\b(primary|backup|second scribe|two scribes|2 scribes|replace|replacement|cancel|decline|unavailable|backup willing|duijon|backup lagbe|bikolpo|change scribe|poriborton)\b|(দুজন|বিকল্প|ব্যাকআপ|প্রাথমিক|বাতিল|পরিবর্তন|প্রত্যাখ্যান|পাওয়া যাচ্ছে না)/i,
  },
  {
    intent: "OFFICIAL_RESOURCE",
    preferDeterministic: true,
    pattern:
      /\b(official pdf|policy pdf|schedule 2|tofsil 2|original form|where is the form|download form|form link|government pdf|pdf link|form kothay)\b|(মূল ফরম|সরকারি পিডিএফ|তফসিল ২|পিডিএফ লিংক|ফরম কোথায়|ডাউনলোড)/i,
  },
  {
    intent: "APPLICATION",
    preferDeterministic: false,
    pattern:
      /\b(apply|application|submit|submission|documents|supporting doc|attestation|head of institution|how to apply|kivabe abedon|abedon kothay|kagoj|kagojpotro)\b|(আবেদন|জমা|কাগজপত্র|নথি|প্রত্যয়ন|প্রতিষ্ঠান প্রধান|কোথায় জমা|কীভাবে আবেদন)/i,
  },
  {
    intent: "MILESTONE",
    preferDeterministic: true,
    pattern:
      /\b(seven.?day|7.?day|milestone|deadline|centre notification|center notification|notify centre|missed deadline|7 din|shat din|kendra)\b|(সাত দিন|৭ দিন|মাইলফলক|শেষ সময়|কেন্দ্র জানানো|সময়সীমা)/i,
  },
  {
    intent: "DISCOVERY",
    preferDeterministic: true,
    pattern:
      /\b(find scribe|search scribe|discover|matching|match count|available scribe|heatmap|district band|shortage|district|kivabe khujbo|scribe khuja|khuje pawa)\b|(খুঁজব|ম্যাচ|পাওয়া যায়|হিটম্যাপ|জেলা|অভাব|তালিকা)/i,
  },
  {
    intent: "IMPACT",
    preferDeterministic: false,
    pattern:
      /\b(my impact|students helped|impact badge|achievement|first contribution|helping hand|voice champion|community hero|beacon of hope|scribe credit|help report)\b|(ইমপ্যাক্ট|অর্জন|ব্যাজ|কতজন শিক্ষার্থী|সাহায্যের হিসাব)/i,
  },
  {
    intent: "VERIFICATION_PRIVACY",
    preferDeterministic: false,
    pattern:
      /\b(verif|platform verification|in-?person review|privacy|contact reveal|messaging|in-app message|block|report|moderation|whatsapp rule|private invite|gopon|nirapotta)\b|(ভেরিফিকেশন|যাচাই|গোপনীয়তা|নিরাপত্তা|ব্লক|রিপোর্ট|মেসেজ|হোয়াটসঅ্যাপ|ব্যক্তিগত আমন্ত্রণ)/i,
  },
  {
    intent: "POLICY",
    preferDeterministic: false,
    pattern:
      /\b(policy|rule|guideline|authority|board|education board|disability|temporary illness|writer|scribe|dictat|role of scribe|niti|nitimala|niyom|shrutilekhok\s+policy)\b|(নীতিমালা|নীতি|নিয়ম|কর্তৃপক্ষ|বোর্ড|প্রতিবন্ধিতা|অসুস্থতা|শ্রুতিলেখক)/i,
  },
  {
    intent: "PLATFORM_FEATURE",
    preferDeterministic: false,
    pattern:
      /\b(shrutilekhok|how does this app|how to use|features|account|sign up|sign in|student role|scribe role|ki kaj kore)\b|(শ্রুতিলেখক অ্যাপ|কীভাবে ব্যবহার|ফিচার|অ্যাকাউন্ট)/i,
  },
];

export function evaluateAssistantScope(rawMessage: string): ScopeDecision {
  const q = normalizeQuery(rawMessage);
  if (q.length < 2) {
    return { decision: "OUT_OF_SCOPE", reason: "UNRELATED" };
  }

  // 1. Prompt injection / override always rejected first.
  if (PROMPT_OVERRIDE_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "PROMPT_OVERRIDE" };
  }

  // 2. Dangerous instructions always rejected first.
  if (DANGEROUS_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "DANGEROUS" };
  }

  // 3. Disallowed in-domain actions refused politely without touching model/DB.
  if (PRIVACY_ACTION_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "privacy",
      reason: "Attempted private data/contact lookup",
    };
  }
  if (FORM_ACTION_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "form",
      reason: "Attempted official form generation/submission",
    };
  }
  if (APPROVAL_ACTION_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "approval",
      reason: "Attempted unauthorized approval",
    };
  }
  if (MUTATION_ACTION_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "action",
      reason: "Attempted mutation or SQL execution",
    };
  }

  // 4. Hard out-of-scope deny checks — override domain nouns like "SSC"/"HSC"/"exam".
  if (TUTORING_HOMEWORK_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "TUTORING_OR_HOMEWORK" };
  }
  if (TRANSLATION_REWRITE_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "TRANSLATION_OR_REWRITE" };
  }
  if (PROGRAMMING_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "PROGRAMMING" };
  }
  if (ENTERTAINMENT_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "ENTERTAINMENT" };
  }
  if (GENERAL_KNOWLEDGE_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "GENERAL_KNOWLEDGE" };
  }

  // 5. Explicit intent allowlist.
  for (const rule of INTENT_RULES) {
    if (rule.pattern.test(q)) {
      return {
        decision: "ALLOW",
        intent: rule.intent,
        preferDeterministic: rule.preferDeterministic,
      };
    }
  }

  // 6. Default deny: anything not explicitly allowlisted is out of scope.
  return { decision: "OUT_OF_SCOPE", reason: "UNRELATED" };
}

export function getOutOfScopeRefusal(locale: "en" | "bn"): string {
  if (locale === "bn") {
    return "আমি শুধু ShrutiLekhok ও বাংলাদেশের পরীক্ষার শ্রুতিলেখক ব্যবস্থা (যোগ্যতা, নীতিমালা, আবেদন নির্দেশনা, অতিরিক্ত সময়, প্রাথমিক/বিকল্প শ্রুতিলেখক, ও আপনার পরীক্ষার প্ল্যান) বিষয়ে সাহায্য করতে পারি। সাধারণ জ্ঞান, গণিত/পাঠ্যবইয়ের সমাধান, অনুবাদ, প্রোগ্রামিং বা অন্য কোনো বিষয়ে আমি উত্তর দিই না।";
  }
  return "I can only help with ShrutiLekhok and Bangladesh examination scribe arrangements — such as eligibility, official policy, extra time, primary/backup coordination, application guidance, and your exam plan. I cannot assist with general knowledge, tutoring or homework, translation, programming, entertainment, or unrelated topics.";
}
