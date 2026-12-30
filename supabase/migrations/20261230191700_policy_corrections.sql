-- 018. Correct references against the eight-page Board scan. Preserve the v1 migration.
do $load$
declare
 v uuid;
 data jsonb:=$kb${
 "version": "bd-2025-12-10-v2",
 "title": "Public and Class Examination Scribe Service Policy 2025",
 "issuer": "Secondary and Higher Education Division, Ministry of Education, Bangladesh",
 "issue_date": "2025-12-10",
 "source_url": "https://dhakaeducationboard.gov.bd/data/20251222104111802906.pdf",
 "topics": [
  {
   "id": "role",
   "page": 2,
   "section": "§2(a)",
   "keywords": [
    "what is a scribe",
    "what does a scribe",
    "শ্রুতিলেখক কে",
    "শ্রুতিলেখক কী",
    "শ্রুতিলেখক কি কাজ"
   ],
   "en": {
    "question": "What does a scribe do?",
    "answer": "A scribe writes the answers you dictate during the exam. You decide what to answer."
   },
   "bn": {
    "question": "শ্রুতিলেখক কী করেন?",
    "answer": "পরীক্ষায় আপনি যে উত্তর মুখে বলবেন, শ্রুতিলেখক তা লিখবেন। উত্তর কী হবে তা আপনিই ঠিক করবেন।"
   }
  },
  {
   "id": "eligibility",
   "page": 2,
   "section": "§2(b), §12",
   "keywords": [
    "who can apply",
    "who qualifies",
    "eligible for a scribe",
    "injury",
    "temporary disability",
    "আবেদন করতে পার",
    "সুবিধা পাব",
    "আঘাত",
    "দুর্ঘটনা",
    "কারা পাব"
   ],
   "en": {
    "question": "Who can request writing assistance?",
    "answer": "The policy covers candidates who can dictate but cannot write because of visual disability, a sudden accident or permanent disability. Check evidence requirements under §12 with the authority."
   },
   "bn": {
    "question": "কারা শ্রুতিলেখকের জন্য আবেদন করতে পারেন?",
    "answer": "দৃষ্টিপ্রতিবন্ধিতা, আকস্মিক দুর্ঘটনা বা স্থায়ী প্রতিবন্ধিতার কারণে যাঁরা লিখতে পারেন না কিন্তু মুখে উত্তর দিতে পারেন, তাঁদের জন্য এই ব্যবস্থা। ধারা ১২ অনুযায়ী প্রয়োজনীয় প্রমাণ কর্তৃপক্ষের কাছে জেনে নিন।"
   }
  },
  {
   "id": "apply",
   "page": 3,
   "section": "§7(2)",
   "keywords": [
    "how to apply",
    "where to apply",
    "submit application",
    "where do i submit",
    "আবেদন করব",
    "জমা দেব",
    "আবেদনের নিয়ম",
    "আবেদনের নিয়ম"
   ],
   "en": {
    "question": "Where do I submit my application?",
    "answer": "As soon as exam dates are announced, apply online or in person to the exam authority using Schedule 2. Confirm submission details with that authority."
   },
   "bn": {
    "question": "আবেদন কোথায় জমা দেব?",
    "answer": "পরীক্ষার তারিখ ঘোষণার সঙ্গে সঙ্গে তফসিল ২ অনুযায়ী পরীক্ষা গ্রহণকারী কর্তৃপক্ষের কাছে অনলাইনে বা সরাসরি আবেদন করুন। জমা দেওয়ার বিস্তারিত তাঁদের কাছে জেনে নিন।"
   }
  },
  {
   "id": "form",
   "page": 6,
   "section": "Schedule 2, pp. 6–8",
   "keywords": [
    "application form",
    "official form",
    "download",
    "schedule 2",
    "ফরম",
    "ফর্ম",
    "তফসিল ২",
    "ডাউনলোড"
   ],
   "en": {
    "question": "Where is the original application form?",
    "answer": "Schedule 2 starts on PDF page 6 and continues through page 8. Complete the original form outside the app."
   },
   "bn": {
    "question": "মূল আবেদন ফরম কোথায় পাব?",
    "answer": "পিডিএফের ৬ নম্বর পৃষ্ঠায় তফসিল ২ শুরু হয়ে ৮ নম্বর পৃষ্ঠায় শেষ হয়েছে। অ্যাপের বাইরে মূল ফরম পূরণ করুন।"
   }
  },
  {
   "id": "documents",
   "page": 8,
   "section": "Schedule 2 attachments, §12",
   "keywords": [
    "documents",
    "attachments",
    "certificate",
    "paperwork",
    "কাগজ",
    "সনদ",
    "সংযুক্তি",
    "প্রত্যয়ন"
   ],
   "en": {
    "question": "Which supporting documents should I prepare?",
    "answer": "Check the nine attachments on page 8, including candidate and scribe identification and educational evidence. Ask which certificates apply. The medical certification under §12(2) must be within six months. Keep documents out of chat."
   },
   "bn": {
    "question": "কী কী কাগজ প্রস্তুত করব?",
    "answer": "৮ নম্বর পৃষ্ঠায় পরীক্ষার্থী ও শ্রুতিলেখকের পরিচয় এবং শিক্ষাগত প্রমাণসহ নয়টি সংযুক্তির তালিকা মিলিয়ে নিন। কোন সনদ প্রযোজ্য জেনে নিন। ধারা ১২(২) অনুযায়ী চিকিৎসা প্রত্যয়নপত্র ছয় মাসের মধ্যে হতে হবে। চ্যাটে নথি পাঠাবেন না।"
   }
  },
  {
   "id": "backup",
   "page": 4,
   "section": "§8",
   "keywords": [
    "two scribes",
    "how many scribes",
    "backup",
    "alternate scribe",
    "দুজন",
    "দুইজন",
    "কতজন",
    "বিকল্প",
    "ব্যাকআপ"
   ],
   "en": {
    "question": "Do I need two scribes?",
    "answer": "You may nominate up to two scribes. Only one approved scribe writes at a time. Confirm approval before relying on a backup."
   },
   "bn": {
    "question": "দুজন শ্রুতিলেখক কি বাধ্যতামূলক?",
    "answer": "সর্বোচ্চ দুজন শ্রুতিলেখকের জন্য আবেদন করতে পারেন। একবারে অনুমোদিত একজনই লিখবেন। বিকল্প শ্রুতিলেখকের অনুমোদন নিশ্চিত করুন।"
   }
  },
  {
   "id": "authority",
   "page": 3,
   "section": "§7(3)",
   "keywords": [
    "who approves",
    "who decides",
    "permission",
    "authority approval",
    "অনুমোদন দেন",
    "অনুমতি কে",
    "সিদ্ধান্ত নেন"
   ],
   "en": {
    "question": "Who decides whether my scribe can attend?",
    "answer": "The exam authority reviews the request and gives its decision. The app’s verification badge only describes the platform review."
   },
   "bn": {
    "question": "শ্রুতিলেখকের অনুমতি কে দেন?",
    "answer": "পরীক্ষা কর্তৃপক্ষ আবেদন যাচাই করে সিদ্ধান্ত জানায়। অ্যাপের যাচাইকরণ চিহ্নটি শুধু প্ল্যাটফর্মে প্রোফাইল যাচাইয়ের তথ্য দেয়।"
   }
  },
  {
   "id": "unavailable",
   "page": 3,
   "section": "§7(1)",
   "keywords": [
    "unavailable",
    "cannot attend",
    "no scribe",
    "can’t find",
    "cannot find",
    "absent",
    "পাচ্ছি না",
    "না পেলে",
    "আসতে পারবে না",
    "অনুপস্থিত"
   ],
   "en": {
    "question": "What if I cannot arrange a scribe?",
    "answer": "If you cannot nominate a scribe in time, apply in writing to the exam authority or centre secretary or officer in charge for a scribe. Confirm arrangements promptly."
   },
   "bn": {
    "question": "শ্রুতিলেখক না পেলে কী করব?",
    "answer": "সময়মতো শ্রুতিলেখক মনোনয়ন দিতে না পারলে পরীক্ষা গ্রহণকারী কর্তৃপক্ষ বা কেন্দ্রসচিব বা ভারপ্রাপ্ত কর্মকর্তার কাছে শ্রুতিলেখকের জন্য লিখিত আবেদন করুন। দ্রুত ব্যবস্থা নিশ্চিত করুন।"
   }
  },
  {
   "id": "milestone",
   "page": 3,
   "section": "§7(6)–(7)",
   "keywords": [
    "seven days",
    "7 days",
    "seven-day",
    "deadline",
    "centre notification",
    "সাত দিন",
    "৭ দিন",
    "সাতদিন",
    "সময়সীমা",
    "কেন্দ্রে জান"
   ],
   "en": {
    "question": "What does the seven-day milestone mean?",
    "answer": "The exam authority should complete formalities and notify the centre in writing at least seven days before the exam. Ask about your application deadline separately. If time is short, contact the authority today."
   },
   "bn": {
    "question": "সাত দিনের সময়সীমা কীসের জন্য?",
    "answer": "পরীক্ষার অন্তত সাত দিন আগে পরীক্ষা কর্তৃপক্ষের আনুষ্ঠানিকতা শেষ করে কেন্দ্রকে লিখিতভাবে জানানোর কথা। আবেদনের শেষ তারিখ আলাদাভাবে জেনে নিন। সময় কম থাকলে আজই কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন।"
   }
  },
  {
   "id": "meeting",
   "page": 3,
   "section": "§7(5)",
   "keywords": [
    "meet the scribe",
    "meet my scribe",
    "meeting",
    "পরিচিত",
    "সাক্ষাৎ",
    "দেখা কর"
   ],
   "en": {
    "question": "Should we meet before the exam?",
    "answer": "When the authority nominates a scribe, it must offer a meeting at least seven days before the exam. Ask the authority to confirm the date."
   },
   "bn": {
    "question": "পরীক্ষার আগে কি দেখা করব?",
    "answer": "কর্তৃপক্ষ শ্রুতিলেখক মনোনীত করলে পরীক্ষার অন্তত সাত দিন আগে সাক্ষাতের সুযোগ দিতে হবে। তারিখটি কর্তৃপক্ষের কাছে নিশ্চিত করুন।"
   }
  },
  {
   "id": "ssc",
   "page": 6,
   "section": "Schedule 1, row 6",
   "keywords": [
    "ssc",
    "এসএসসি",
    "এস এস সি",
    "মাধ্যমিক পরীক্ষা"
   ],
   "en": {
    "question": "What is the education limit for an SSC scribe?",
    "answer": "The maximum is Class 8. A person above Class 8 exceeds the SSC limit. The authority makes the final decision."
   },
   "bn": {
    "question": "এসএসসি পরীক্ষায় শ্রুতিলেখক সর্বোচ্চ কোন শ্রেণির হতে পারেন?",
    "answer": "সর্বোচ্চ অষ্টম শ্রেণি। অষ্টম শ্রেণির বেশি শিক্ষাগত যোগ্যতা থাকলে এসএসসির সীমা ছাড়িয়ে যায়। চূড়ান্ত সিদ্ধান্ত পরীক্ষা কর্তৃপক্ষের।"
   }
  },
  {
   "id": "hsc",
   "page": 6,
   "section": "Schedule 1, row 7",
   "keywords": [
    "hsc",
    "এইচএসসি",
    "এইচ এস সি",
    "উচ্চমাধ্যমিক"
   ],
   "en": {
    "question": "What is the education limit for an HSC scribe?",
    "answer": "The maximum is Class 10. The authority must still approve the arrangement."
   },
   "bn": {
    "question": "এইচএসসি পরীক্ষার জন্য কোন শ্রেণির শ্রুতিলেখক নিতে পারব?",
    "answer": "শ্রুতিলেখকের শিক্ষাগত যোগ্যতা সর্বোচ্চ দশম শ্রেণি হতে পারে। পরীক্ষা কর্তৃপক্ষের অনুমতি নিতে হবে।"
   }
  },
  {
   "id": "primary",
   "page": 6,
   "section": "Schedule 1, row 1",
   "keywords": [
    "primary school",
    "primary level",
    "primary exam",
    "teacher",
    "প্রাথমিক",
    "শিক্ষক"
   ],
   "en": {
    "question": "Who can write for a primary school candidate?",
    "answer": "The schedule specifies a teacher. Ask the authority which teacher qualifies for your exam. Automatic matching is unavailable for this case."
   },
   "bn": {
    "question": "প্রাথমিক স্তরে কে শ্রুতিলেখক হতে পারেন?",
    "answer": "তফসিলে একজন শিক্ষকের কথা বলা হয়েছে। কোন শিক্ষক আপনার পরীক্ষার জন্য গ্রহণযোগ্য তা কর্তৃপক্ষের কাছে জেনে নিন। এই ক্ষেত্রে অ্যাপ স্বয়ংক্রিয়ভাবে কাউকে নির্বাচন করে না।"
   }
  },
  {
   "id": "school",
   "page": 6,
   "section": "Schedule 1, rows 2–5",
   "keywords": [
    "class 6",
    "class 7",
    "class 8",
    "class 9",
    "ষষ্ঠ শ্রেণি",
    "সপ্তম শ্রেণি",
    "অষ্টম শ্রেণি",
    "নবম শ্রেণি",
    "৬ষ্ঠ",
    "৭ম",
    "৮ম",
    "৯ম"
   ],
   "en": {
    "question": "What limits apply in Classes 6 to 9?",
    "answer": "For candidates in Classes 6, 7, 8 and 9, the respective maximum qualifications are Classes 5, 6, 7 and 8."
   },
   "bn": {
    "question": "ষষ্ঠ থেকে নবম শ্রেণির ক্ষেত্রে সীমা কত?",
    "answer": "ষষ্ঠ, সপ্তম, অষ্টম ও নবম শ্রেণির পরীক্ষার্থীর জন্য শ্রুতিলেখকের শিক্ষাগত যোগ্যতার সর্বোচ্চ সীমা যথাক্রমে পঞ্চম, ষষ্ঠ, সপ্তম ও অষ্টম শ্রেণি।"
   }
  },
  {
   "id": "honours",
   "page": 6,
   "section": "Schedule 1, rows 8–11",
   "keywords": [
    "honours",
    "honors",
    "bachelor",
    "স্নাতক",
    "অনার্স"
   ],
   "en": {
    "question": "What are the undergraduate limits?",
    "answer": "The first-year ceiling is HSC. For years two, three and four, the maximum is respectively first, second and third year of the degree. Check equivalent qualifications with the authority."
   },
   "bn": {
    "question": "স্নাতক বা অনার্স পরীক্ষার জন্য সীমা কত?",
    "answer": "প্রথম বর্ষের জন্য সর্বোচ্চ এইচএসসি। দ্বিতীয়, তৃতীয় ও চতুর্থ বর্ষের জন্য যথাক্রমে স্নাতক প্রথম, দ্বিতীয় ও তৃতীয় বর্ষ। সমমানের যোগ্যতা কর্তৃপক্ষের কাছে যাচাই করুন।"
   }
  },
  {
   "id": "masters",
   "page": 6,
   "section": "Schedule 1, row 12",
   "keywords": [
    "master",
    "postgraduate",
    "মাস্টার্স",
    "স্নাতকোত্তর"
   ],
   "en": {
    "question": "What is the limit for a master’s exam or above?",
    "answer": "The ceiling is a bachelor’s or honours degree. Ask the exam authority about equivalence."
   },
   "bn": {
    "question": "মাস্টার্স বা তার ওপরের পরীক্ষায় সীমা কত?",
    "answer": "শ্রুতিলেখকের সর্বোচ্চ শিক্ষাগত যোগ্যতা স্নাতক বা অনার্স। সমমানের যোগ্যতা সম্পর্কে পরীক্ষা কর্তৃপক্ষের কাছে জেনে নিন।"
   }
  },
  {
   "id": "skills",
   "page": 2,
   "section": "§5",
   "keywords": [
    "handwriting",
    "pronunciation",
    "skills",
    "হাতের লেখা",
    "উচ্চারণ",
    "বানান",
    "দক্ষতা"
   ],
   "en": {
    "question": "What skills should I look for?",
    "answer": "Look for clear pronunciation, legible handwriting, accurate spelling and the ability to write quickly. The education limit still applies."
   },
   "bn": {
    "question": "কোন দক্ষতাগুলো দেখব?",
    "answer": "স্পষ্ট উচ্চারণ, পাঠযোগ্য হাতের লেখা, শুদ্ধ বানান ও দ্রুত লেখার দক্ষতা দেখুন। শিক্ষাগত যোগ্যতার সীমাও প্রযোজ্য।"
   }
  },
  {
   "id": "extra_time",
   "page": 4,
   "section": "§9(1)",
   "keywords": [
    "extra time",
    "additional time",
    "extended time",
    "অতিরিক্ত সময়",
    "অতিরিক্ত সময়",
    "বাড়তি সময়",
    "বাড়তি সময়",
    "কত মিনিট"
   ],
   "en": {
    "question": "How much extra time does the policy describe?",
    "answer": "Extra time is one quarter of the exam duration, or 15 minutes per hour. For papers under an hour use the same proportion. The minimum is 10 minutes. Confirm with the authority."
   },
   "bn": {
    "question": "কতটা অতিরিক্ত সময় পাওয়া যায়?",
    "answer": "অতিরিক্ত সময় পরীক্ষার মোট সময়ের এক চতুর্থাংশ, অর্থাৎ প্রতি ঘণ্টায় ১৫ মিনিট। এক ঘণ্টার কম হলেও আনুপাতিক হারে সময় প্রযোজ্য। ন্যূনতম অতিরিক্ত সময় ১০ মিনিট। কর্তৃপক্ষের কাছে নিশ্চিত করুন।"
   }
  },
  {
   "id": "braille",
   "page": 4,
   "section": "§10, Schedule 2",
   "keywords": [
    "braille",
    "screen reader",
    "ব্রেইল",
    "স্ক্রিন রিডার"
   ],
   "en": {
    "question": "Can I request Braille or a screen reader?",
    "answer": "Ask the authority in writing about Braille or screen reader support and list devices on Schedule 2. Computer use requires special permission and no internet connection."
   },
   "bn": {
    "question": "ব্রেইল বা স্ক্রিন রিডার চাইলে কী করব?",
    "answer": "ব্রেইল বা স্ক্রিন রিডারের সুবিধা সম্পর্কে কর্তৃপক্ষকে লিখিতভাবে জানান এবং তফসিল ২-এ যন্ত্রের বিবরণ দিন। কম্পিউটার ব্যবহারে বিশেষ অনুমতি প্রয়োজন এবং ইন্টারনেট সংযোগ রাখা যাবে না।"
   }
  },
  {
   "id": "room",
   "page": 4,
   "section": "§11(a)–(b)",
   "keywords": [
    "separate room",
    "seating",
    "আলাদা কক্ষ",
    "পৃথক কক্ষ",
    "বসার ব্যবস্থা"
   ],
   "en": {
    "question": "Where will I sit with the scribe?",
    "answer": "The centre must arrange a ground-floor exam and suitable seating. Confirm the room and any additional needs in advance."
   },
   "bn": {
    "question": "শ্রুতিলেখক নিয়ে কোথায় বসব?",
    "answer": "কেন্দ্রকে নিচতলায় পরীক্ষা ও উপযুক্ত আসনের ব্যবস্থা করতে হবে। কক্ষ ও অতিরিক্ত প্রয়োজনের বিষয়ে আগেই নিশ্চিত হন।"
   }
  }
 ],
 "fallbacks": {
  "demo": {
   "en": "Demo FAQ · Human review pending. Confirm current instructions with your exam authority.",
   "bn": "ডেমো প্রশ্নোত্তর · মানব পর্যালোচনা বাকি। বর্তমান নির্দেশনা পরীক্ষা কর্তৃপক্ষের কাছে যাচাই করুন।"
  },
  "unknown": {
   "en": "I couldn’t confirm this from the policy. Ask your institution or exam authority for current instructions.",
   "bn": "নীতিমালা থেকে বিষয়টি নিশ্চিত করতে পারিনি। বর্তমান নির্দেশনা আপনার প্রতিষ্ঠান বা পরীক্ষা কর্তৃপক্ষের কাছে জেনে নিন।"
  },
  "clarify": {
   "en": "Which exam level and topic do you mean? Choose a question below.",
   "bn": "কোন স্তরের পরীক্ষা আর কোন বিষয় জানতে চান? নিচের একটি প্রশ্ন বেছে নিন।"
  },
  "offline": {
   "en": "The assistant is unavailable. You can still browse the saved FAQs and open the original policy when online.",
   "bn": "সহকারী এখন পাওয়া যাচ্ছে না। সংরক্ষিত প্রশ্নোত্তর পড়তে পারেন। ইন্টারনেট থাকলে মূল নীতিমালা খুলুন।"
  },
  "privacy": {
   "en": "I can’t share private contact details or another person’s plan. Please leave personal identifiers and medical records out of chat.",
   "bn": "কারও ব্যক্তিগত যোগাযোগের তথ্য বা অন্যের পরীক্ষার পরিকল্পনা দেখাতে পারি না। চ্যাটে পরিচয়পত্র বা চিকিৎসার নথি দেবেন না।"
  },
  "form": {
   "en": "I cannot submit an application. Complete Schedule 2 on PDF pages 6–8 independently.",
   "bn": "আমি আবেদন জমা দিতে পারি না। পিডিএফের ৬–৮ পৃষ্ঠার তফসিল ২ নিজে পূরণ করুন।"
  },
  "action": {
   "en": "I can explain the steps. To send an invitation or change a checklist, open My Exam Plan.",
   "bn": "আমি ধাপগুলো বুঝিয়ে দিতে পারি। আমন্ত্রণ পাঠাতে বা তালিকা বদলাতে My Exam Plan খুলুন।"
  },
  "approval": {
   "en": "Only the exam authority can approve your arrangement. The app shows decisions reported by the student.",
   "bn": "শুধু পরীক্ষা কর্তৃপক্ষ অনুমতি দিতে পারে। অ্যাপে পরীক্ষার্থীর জানানো সিদ্ধান্ত দেখানো হয়।"
  },
  "plan": {
   "en": "Sign in as a student and select your own exam plan to see your next steps.",
   "bn": "পরবর্তী ধাপ দেখতে পরীক্ষার্থী হিসেবে সাইন ইন করে নিজের পরীক্ষার পরিকল্পনা বেছে নিন।"
  },
  "urgent": {
   "en": "Contact your institution or exam authority today about pending arrangements. The app cannot notify your centre.",
   "bn": "অসম্পূর্ণ ব্যবস্থা নিয়ে আজই প্রতিষ্ঠান বা পরীক্ষা কর্তৃপক্ষের সঙ্গে যোগাযোগ করুন। অ্যাপ আপনার কেন্দ্রকে খবর দিতে পারে না।"
  },
  "limited": {
   "en": "Please wait a minute before trying again. You can browse the FAQs now.",
   "bn": "এক মিনিট পরে আবার চেষ্টা করুন। এখন প্রশ্নোত্তর পড়তে পারেন।"
  }
 }
}$kb$;
 lang text;
 n integer;
begin
 select id into strict v from private.policy_versions where active and applicability='BD'
 and issue_date=(data->>'issue_date')::date and source_url=data->>'source_url' and human_reviewed_at is null for update;
 update private.policy_sections set section_ref='Schedule 1, p. 6'
 where policy_version_id=v and section_ref='Schedule 1, p. 7' and human_reviewed_at is null;
 foreach lang in array array['bn','en'] loop
 update private.policy_sections s set section_ref=t->>'section',pdf_page=(t->>'page')::smallint,
 reviewed_text=t->lang->>'answer',faq_version=data->>'version'
 from jsonb_array_elements(data->'topics') t
 where s.policy_version_id=v and s.locale=lang and s.faq_id=t->>'id'
 and s.faq_version='bd-2025-12-10-v1' and s.human_reviewed_at is null;
 get diagnostics n=row_count;
 if n<>20 then raise exception 'Unexpected FAQ baseline'; end if;
 insert into private.assistant_copy select v,data->>'version',lang,jsonb_object_agg(key,value->>lang)
 from jsonb_each(data->'fallbacks');
 end loop;
end $load$;

create or replace function public.get_policy_faqs(locale_code text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=private.actor();
begin
 if locale_code is null or locale_code not in ('bn','en') then raise exception 'Invalid locale' using errcode='22023'; end if;
 perform private.throttle('get_policy_faqs',30);
 return (select jsonb_build_object('version',c.version,'locale',c.locale,'fallbacks',c.fallback,
 'title',v.title,'issue_date',v.issue_date,'source_url',v.source_url,
 'issuer','Secondary and Higher Education Division, Ministry of Education, Bangladesh',
 'topics',(select jsonb_agg(jsonb_build_object('id',s.faq_id,'page',s.pdf_page,'section',s.section_ref,
 'question',s.faq_question,'answer',s.reviewed_text,'keywords',s.keywords,
 'citation_id',c.version||'/'||s.faq_id||'/'||c.locale,
 'href',v.source_url||'#page='||s.pdf_page,
 'reviewed',v.human_reviewed_at is not null and s.human_reviewed_at is not null)
 order by s.pdf_page,s.faq_id) from private.policy_sections s
 where s.policy_version_id=v.id and s.locale=c.locale and s.faq_version=c.version))
 from private.policy_versions v join private.assistant_copy c on c.policy_id=v.id
 where v.active and v.applicability='BD' and c.version='bd-2025-12-10-v2' and c.locale=locale_code);
end $$;
