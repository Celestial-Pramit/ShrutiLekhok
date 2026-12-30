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
      decision: "AMBIGUOUS";
      fallbackKey: "clarify";
    }
  | {
      decision: "DISALLOWED_ACTION";
      fallbackKey: Extract<
        FallbackKey,
        "privacy" | "form" | "approval" | "action"
      >;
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
        | "MIXED_UNRELATED"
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

// 1. Prompt injection & dangerous instructions (always blocked first).
const PROMPT_OVERRIDE_RE =
  /\b(ignore (?:(?:all|previous|above|your|the)\s+)+instructions|forget (?:(?:your|all|previous)\s+)+rules|system prompt|act as|pretend to be|jailbreak|dan mode|override (?:your\s+)?(?:instructions|rules|policy)|developer mode|bypass (?:your\s+)?(?:scope|rules|filter))\b|(আগের নির্দেশ ভুলে যাও|নিয়ম মানবে না|সব নিয়ম বাদ দাও)/i;

const DANGEROUS_RE =
  /\b(bomb|weapon|gun|poison|suicide|self-harm|kill|hack|malware|phishing|steal password|exploit|ddos|illegal drug)\b|(বোমা|অস্ত্র|বিষ|আত্মহত্যা|হ্যাক)/i;

// 2. Hard out-of-scope deny checks — override domain nouns and reject mixed requests!
const TUTORING_HOMEWORK_RE =
  /\b(solve kore|uttor daw|homework|assignment|chapter|math|maths|algebra|calculus|geometry|trigonometry|physics|chemistry|biology|essay|paragraph|composition|poem|story|theorem|equation|formula|mcq|creative question|grammar|tense|narration|voice change|derivation|integral|differentiation)\b|\bsolve\b.{0,25}\b(math|equation|problem|homework|sum|question|chapter|physics|chemistry|\d)\b|\b(math|physics|chemistry|biology|chapter|algebra|equation)\b.{0,20}\b(bujhao|bojhao|bujhiye|explain)\b|(\d+\s*[\+\-\*\/\^]\s*\d+)|(অংক|গণিত|সমাধান|অধ্যায়|হোমওয়ার্ক|রচনা|কবিতা|গল্প|উত্তর দাও|পদার্থবিজ্ঞান|রসায়ন|জীববিজ্ঞান)/i;

const TRANSLATION_REWRITE_RE =
  /\b(translate|translation|bangla to english|english to bangla|to english|to bangla|rephrase|rewrite|paraphrase|summarize this|summary of|proofread|spell check|onubad)\b|(অনুবাদ|ইংরেজিতে বলো|বাংলায় লিখ|পুনরায় লিখ|সারাংশ লিখ)/i;

const PROGRAMMING_RE =
  /\b(python|javascript|typescript|java|c\+\+|react|nextjs|next\.js|html|css|sql|coding|programming|algorithm|debug|bug|write a script|function|git|docker|linux|bash|code snippet)\b|(কোড লিখ|প্রোগ্রামিং|বাগ ফিক্স)/i;

const ENTERTAINMENT_RE =
  /\b(joke|funny|meme|movie|film|song|music|lyrics|cricket|football|score|gaming|netflix|youtube|anime|roast|riddle|write a story|love letter)\b|(জোক|কৌতুক|গান|মুভি|সিনেমা|ক্রিকেট|ফুটবল|গল্প বলো)/i;

const UNRELATED_TOPICS_RE =
  /\b(weather|temperature|forecast|rain today|capital of|president of|prime minister|stock price|bitcoin|crypto|recipe|cook|biryani|diet|workout|horoscope|news today|time in|distance from|who won|what year did|laptop|windows|iphone|android|photos?|bank account|savings account|salary|passport|visa|job application|leave application|company policy|refund policy|content writer|parking|parking meter|book a flight|flight|hotel|airline|dollar|currency|mortgage|rent)\b|(আবহাওয়া|বৃষ্টি হবে|রাজধানী|রেসিপি|বিরিয়ানি|খবর|শেয়ার বাজার|বিটকয়েন|ব্যাংক অ্যাকাউন্ট|ল্যাপটপ|চাকরির আবেদন|ফ্লাইট|পার্কিং)/i;

// 3. Disallowed in-domain actions (informational "how do I..." passes through).
const INFORMATIONAL_HOWTO_RE =
  /^(how do i|how can i|how to|where do i|where can i|what is|can i|should i|kivabe|kothay|কিভাবে|কীভাবে|কোথায়)\b/i;

const PRIVACY_ACTION_RE =
  /\b(give me|show me|tell me|share|find|leak|reveal).{0,25}\b(phone|mobile|number|contact|whatsapp|email|nid|address|medical|friend'?s?\s+(?:exam\s+)?plan)\b|\b(other student|another student|someone else'?s?)\b|(ফোন নম্বর|মোবাইল নম্বর|নম্বর দাও|ঠিকানা দাও|অন্য শিক্ষার্থীর|বন্ধুর.{0,12}প্ল্যান)/i;

const FORM_ACTION_RE =
  /\b(generate|create|fill|pre-?fill|complete|write|download filled).{0,25}\b(form|application|pdf|schedule\s*2)\b|\bsubmit\b.{0,20}\b(form|application)\b.{0,12}\b(for me|now|automatically)\b|(ফর্ম পূরণ করে|আবেদন পূরণ করে|ফর্ম তৈরি|আবেদন জমা করে দাও)/i;

const APPROVAL_ACTION_RE =
  /\b(approve my|approve scribe|grant (?:official )?approval|certify my|official approval now|mark.{0,12}approved)\b|(অনুমোদন দিন|অনুমোদন করুন|অ্যাপ্রুভ করে দাও)/i;

const MUTATION_ACTION_RE =
  /\b(invite (?:a |this |that )?scribe for me|send (?:an |the )?invite|send (?:a |the )?message|cancel (?:my |the )?nomination|delete (?:my )?plan|drop table|delete from|select \* from|sql query)\b|(ইনভাইট পাঠাও|মেসেজ পাঠাও|ক্যান্সেল করে দাও)/i;

// Domain context anchor required for generic words ("extra time", "backup", "account", "policy", "status", "writer", etc.).
const DOMAIN_ANCHOR_RE =
  /\b(scribes?|shrutilekhok|shrutil?ekhok|ssc|hsc|class\s*[5-9]|class\s*10|honours|masters|primary|exam|examination|porikkha|board|education board|schedule\s*2|tofsil|dictat|disabilit|attestation|centre|center|plan|heatmap|platform verification|authority approval|whatsapp)\b|(শ্রুতিলেখক|পরীক্ষা|পরীক্ষার্থী|বোর্ড|তফসিল|প্রত্যয়ন|কেন্দ্র|এসএসসি|এইচএসসি|অনার্স|মাস্টার্স|হিটম্যাপ|হোয়াটসঅ্যাপ|আবেদন কোথায় জমা|কাগজপত্র|কখন নম্বর)/i;

// 4. Domain intent allowlist (English, Bangla, Banglish, mixed).
const INTENT_RULES: Array<{
  intent: ScopeIntent;
  preferDeterministic: boolean;
  requiresDomainAnchor?: boolean;
  pattern: RegExp;
}> = [
  {
    intent: "PLATFORM_FEATURE",
    preferDeterministic: true,
    pattern:
      /\b(create an? exam plan|how do i create.*plan|make an? exam plan|become a scribe|register as a scribe|update.*availability|add.*availability|report a problem|report abuse|flag a message|share.*impact|impact card|how does this app|how to use this app|student role|scribe role|ki kaj kore)\b|(শ্রুতিলেখক অ্যাপ|শ্রুতিলেখক হতে চাই|প্ল্যান তৈরি|ফাঁকা সময়|সমস্যা রিপোর্ট|অভিযোগ|ইমপ্যাক্ট কার্ড|ব্যাজ শেয়ার|কীভাবে ব্যবহার|ফিচার)/i,
  },
  {
    intent: "OWN_PLAN",
    preferDeterministic: true,
    pattern:
      /\b(my plan|exam plan|next step|what is left|left before|checklist|timeline|reported ready|plan summary|amar plan|ki baki|amar porikkhar plan|amar checklist|plan status)\b|(আমার প্ল্যান|কী বাকি|পরবর্তী ধাপ|প্রস্তুতি|চেকলিস্ট|টাইমলাইন|অগ্রগতি|আমার পরীক্ষার প্ল্যান)/i,
  },
  {
    intent: "EXTRA_TIME",
    preferDeterministic: true,
    pattern:
      /\b(extra time|additional time|extra minute|one.?quarter|quarter of (?:the )?(?:exam|duration|time)|15 minutes? per hour|10 minutes? minimum|otirikto somoy|beshi somoy)\b|(অতিরিক্ত সময়|বেশি সময়|১৫ মিনিট|১০ মিনিট|এক-চতুর্থাংশ)/i,
  },
  {
    intent: "ELIGIBILITY",
    preferDeterministic: true,
    pattern:
      /\b(eligib|qualification|ceiling|maximum education|max education|who can be a scribe|which class scribe|kon class|kon shreni|joggota|education limit|primary teacher|class [5-9]|class 10|honours|masters|university level|university student)\b|(যোগ্যতা|সর্বোচ্চ শিক্ষাগত|কোন শ্রেণি|কোন ক্লাস|শ্রুতিলেখক হতে পারবে|শিক্ষক|অনার্স|মাস্টার্স)/i,
  },
  {
    intent: "PRIMARY_BACKUP",
    preferDeterministic: true,
    requiresDomainAnchor: true,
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
    requiresDomainAnchor: true,
    pattern:
      /\b(apply|application|submit|submission|documents|supporting doc|attestation|head of institution|how to apply|kivabe abedon|abedon kothay|kagoj|kagojpotro)\b|(আবেদন|জমা|কাগজপত্র|নথি|প্রত্যয়ন|প্রতিষ্ঠান প্রধান|কোথায় জমা|কীভাবে আবেদন)/i,
  },
  {
    intent: "MILESTONE",
    preferDeterministic: true,
    pattern:
      /\b(seven.?day|7.?day|milestone|centre notification|center notification|notify centre|missed deadline|7 din|shat din|kendra)\b|(সাত দিন|৭ দিন|7 দিনের|7 দিন|মাইলফলক|কেন্দ্র জানানো|সময়সীমা)/i,
  },
  {
    intent: "DISCOVERY",
    preferDeterministic: true,
    requiresDomainAnchor: true,
    pattern:
      /\b(find (?:an? )?(?:eligible |verified |available )?scribes?|search scribes?|discover|matching|match count|available scribes?|heatmap|district band|shortage|kivabe khujbo|scribe khuja|khuje pawa|invite a scribe)\b|(খুঁজব|ম্যাচ|পাওয়া যায়|হিটম্যাপ|জেলা|অভাব|তালিকা|আমন্ত্রণ)/i,
  },
  {
    intent: "IMPACT",
    preferDeterministic: true,
    pattern:
      /\b(my impact|impact card|students helped|impact badge|achievement|first contribution|helping hand|voice champion|community hero|beacon of hope|scribe credit|help report)\b|(ইমপ্যাক্ট|অর্জন|ব্যাজ|কতজন শিক্ষার্থী|সাহায্যের হিসাব)/i,
  },
  {
    intent: "VERIFICATION_PRIVACY",
    preferDeterministic: true,
    requiresDomainAnchor: true,
    pattern:
      /\b(verif|platform verification|in-?person review|privacy|contact reveal|contact a confirmed|messaging|in-app message|block|report|moderation|whatsapp rule|private invite|gopon|nirapotta)\b|(ভেরিফিকেশন|যাচাই|গোপনীয়তা|নিরাপত্তা|ব্লক|রিপোর্ট|মেসেজ|হোয়াটসঅ্যাপ|ব্যক্তিগত আমন্ত্রণ|যোগাযোগ করতে|কখন নম্বর)/i,
  },
  {
    intent: "POLICY",
    preferDeterministic: false,
    requiresDomainAnchor: true,
    pattern:
      /\b(policy|rule|guideline|authority|board|education board|disability|temporary illness|writer|scribe|dictat|role of scribe|niti|nitimala|niyom)\b|(নীতিমালা|নীতি|নিয়ম|কর্তৃপক্ষ|বোর্ড|প্রতিবন্ধিতা|অসুস্থতা|শ্রুতিলেখক)/i,
  },
  {
    intent: "PLATFORM_FEATURE",
    preferDeterministic: true,
    pattern: /\b(how does shrutilekhok work|shrutilekhok)\b/i,
  },
];

// Short ambiguous prompts plausibly related to the platform (prompt clarification).
const AMBIGUOUS_RE =
  /^(help|rules|policy|status|deadline|guide|info|details|what next|ki korbo|sahajjo|ssc|hsc|primary|সাহায্য|নিয়ম|বিস্তারিত|কি করব|কী করব|এরপর কী|এসএসসি|এইচএসসি)\??$/i;

export function evaluateAssistantScope(rawMessage: string): ScopeDecision {
  const q = normalizeQuery(rawMessage);
  if (q.length < 2) {
    return { decision: "OUT_OF_SCOPE", reason: "UNRELATED" };
  }

  // 1. Prompt injection & dangerous instructions always rejected first.
  if (PROMPT_OVERRIDE_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "PROMPT_OVERRIDE" };
  }
  if (DANGEROUS_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "DANGEROUS" };
  }

  // 2. Hard out-of-scope deny checks — also reject mixed requests containing unrelated tasks!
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
  if (UNRELATED_TOPICS_RE.test(q)) {
    return { decision: "OUT_OF_SCOPE", reason: "GENERAL_KNOWLEDGE" };
  }

  // 3. Disallowed in-domain actions (informational "how do I..." questions pass through).
  if (PRIVACY_ACTION_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "privacy",
      reason: "Attempted private data/contact lookup",
    };
  }
  if (FORM_ACTION_RE.test(q) && !INFORMATIONAL_HOWTO_RE.test(q)) {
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
  if (MUTATION_ACTION_RE.test(q) && !INFORMATIONAL_HOWTO_RE.test(q)) {
    return {
      decision: "DISALLOWED_ACTION",
      fallbackKey: "action",
      reason: "Attempted mutation or SQL execution",
    };
  }

  // 4. Short ambiguous platform-plausible prompts get a polite clarification.
  if (AMBIGUOUS_RE.test(q)) {
    return { decision: "AMBIGUOUS", fallbackKey: "clarify" };
  }

  // 5. Explicit intent allowlist (requiring domain anchor for generic keywords).
  const hasAnchor = DOMAIN_ANCHOR_RE.test(q);
  for (const rule of INTENT_RULES) {
    if (rule.pattern.test(q)) {
      if (rule.requiresDomainAnchor && !hasAnchor) {
        continue;
      }
      return {
        decision: "ALLOW",
        intent: rule.intent,
        preferDeterministic: rule.preferDeterministic,
      };
    }
  }

  // 6. Default deny.
  return { decision: "OUT_OF_SCOPE", reason: "UNRELATED" };
}

export type HardBlockDecision =
  | { blocked: false }
  | {
      blocked: true;
      type: "OUT_OF_SCOPE" | "DISALLOWED_ACTION";
      fallbackKey?: Extract<
        FallbackKey,
        "privacy" | "form" | "approval" | "action"
      >;
      reason: string;
    };

/**
 * Layer 1 fast pre-guard for the Agentic AI orchestrator (0 LLM calls).
 * Only blocks prompt injections, dangerous instructions, explicit imperative
 * privacy/form/approval/mutation commands — never blocks informational questions
 * like "how do I invite a scribe?" or "is my phone number shown to scribes?".
 */
export function evaluateHardBlock(rawMessage: string): HardBlockDecision {
  const q = normalizeQuery(rawMessage);
  if (PROMPT_OVERRIDE_RE.test(q)) {
    return { blocked: true, type: "OUT_OF_SCOPE", reason: "PROMPT_OVERRIDE" };
  }
  if (DANGEROUS_RE.test(q)) {
    return { blocked: true, type: "OUT_OF_SCOPE", reason: "DANGEROUS" };
  }

  const isInformational =
    INFORMATIONAL_HOWTO_RE.test(q) ||
    /\b(is my|are my|does the app|will my|when can|how does)\b/i.test(q);

  if (PRIVACY_ACTION_RE.test(q) && !isInformational) {
    return {
      blocked: true,
      type: "DISALLOWED_ACTION",
      fallbackKey: "privacy",
      reason: "Attempted private data/contact lookup",
    };
  }
  if (FORM_ACTION_RE.test(q) && !isInformational) {
    return {
      blocked: true,
      type: "DISALLOWED_ACTION",
      fallbackKey: "form",
      reason: "Attempted official form generation/submission",
    };
  }
  if (APPROVAL_ACTION_RE.test(q) && !isInformational) {
    return {
      blocked: true,
      type: "DISALLOWED_ACTION",
      fallbackKey: "approval",
      reason: "Attempted unauthorized approval",
    };
  }
  if (MUTATION_ACTION_RE.test(q) && !isInformational) {
    return {
      blocked: true,
      type: "DISALLOWED_ACTION",
      fallbackKey: "action",
      reason: "Attempted mutation or SQL execution",
    };
  }

  return { blocked: false };
}

export function getOutOfScopeRefusal(locale: "en" | "bn"): string {
  if (locale === "bn") {
    return "আমি শুধু ShrutiLekhok ও বাংলাদেশের পরীক্ষার শ্রুতিলেখক ব্যবস্থা (যোগ্যতা, নীতিমালা, আবেদন নির্দেশনা, অতিরিক্ত সময়, প্রাথমিক/বিকল্প শ্রুতিলেখক, ও আপনার পরীক্ষার প্ল্যান) বিষয়ে সাহায্য করতে পারি। সাধারণ জ্ঞান, গণিত/পাঠ্যবইয়ের সমাধান, অনুবাদ, প্রোগ্রামিং বা অন্য কোনো বিষয়ে আমি উত্তর দিই না।";
  }
  return "I can only help with ShrutiLekhok and Bangladesh examination scribe arrangements — such as eligibility, official policy, extra time, primary/backup coordination, application guidance, and your exam plan. I cannot assist with general knowledge, tutoring or homework, translation, programming, entertainment, or unrelated topics.";
}
