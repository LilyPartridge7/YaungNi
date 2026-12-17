import {
  JobListing,
  MicroTask,
  SafetyCheckResult,
  SkillId,
  SkillPassportEntry,
  UserProfile,
} from "./types";

export const SKILL_LABELS: Record<SkillId, { en: string; my: string }> = {
  "skill-customer-reply": {
    en: "Customer Inquiry Reply",
    my: "ဖောက်သည်မေးခွန်း ဖြေကြားခြင်း",
  },
  "skill-product-caption": {
    en: "Product Caption Writing",
    my: "ကုန်ပစ္စည်း Caption ရေးသားခြင်း",
  },
  "skill-order-recording": {
    en: "Order Recording",
    my: "အော်ဒါမှတ်တမ်းတင်ခြင်း",
  },
  "skill-sheet-basics": {
    en: "Basic Order Spreadsheet",
    my: "အခြေခံ စာရင်းဇယား စီမံခြင်း",
  },
};

export const DEMO_MA_AYE_PROFILE: UserProfile = {
  name: "Ma Aye (Demo)",
  nameMy: "မအေး (စမ်းသပ်ပရိုဖိုင်)",
  bio: "Stay-at-home mother • 4-year career gap • Looking for flexible remote micro-work",
  bioMy: "အိမ်ရှင်မ • ၄ နှစ်ကြာ အလုပ်နားထားသူ • အိမ်မှ အချိန်ပိုင်းအလုပ် ရှာဖွေနေသူ",
  isDemoProfile: true,
  dailyTotalMinutes: 60,
  uninterruptedBlockMinutes: 15,
  device: "smartphone",
  interestTrack: "SME Online Shop & Social Media Assistant",
  completedSkillIds: ["skill-customer-reply", "skill-order-recording"],
  paused: false,
};

export const CURATED_TASKS: MicroTask[] = [
  {
    id: "task-01",
    skillId: "skill-customer-reply",
    dayRange: "Days 1–3",
    title: "Warm & Clear Customer Reply",
    titleMy: "ဖောက်သည်မေးခွန်းကို နွေးထွေးရှင်းလင်းစွာ ဖြေကြားခြင်း",
    durationMinutes: 15,
    microLesson:
      "Use the 3-step reply formula: (1) Polite greeting, (2) Exact price & delivery time, (3) Simple question to confirm the order.",
    microLessonMy:
      "အဆင့် ၃ ဆင့်ဖြင့်ဖြေပါ — (၁) ယဉ်ကျေးစွာနှုတ်ဆက်ပါ၊ (၂) ဈေးနှုန်းနှင့် ပို့ဆောင်ချိန်ကို တိကျစွာပြောပါ၊ (၃) အော်ဒါအတည်ပြုရန် ရိုးရှင်းစွာမေးပါ။",
    guidedPrompt:
      "A customer asks: 'How much is the vanilla cupcake box and can you deliver tomorrow?' Ask NiNi for tips before writing.",
    guidedPromptMy:
      "ဖောက်သည်တစ်ဦးက 'ဗနီလာကပ်ကိတ်ဘူး ဘယ်လောက်လဲ၊ မနက်ဖြန်ပို့ပေးနိုင်လား' ဟုမေးလာပါသည်။ NiNi ထံ အကြံဉာဏ်တောင်းနိုင်ပါသည်။",
    assessmentPrompt:
      "Reply politely to a Facebook customer asking for the price of a 6-piece vanilla cupcake box (12,000 MMK) and tomorrow's Yangon delivery.",
    assessmentPromptMy:
      "ဗနီလာကပ်ကိတ် ၆ လုံးဘူး (၁၂,၀၀၀ ကျပ်) နှင့် မနက်ဖြန် ရန်ကုန်ပို့ဆောင်မှုအကြောင်း မေးမြန်းသော ဖောက်သည်အား ယဉ်ကျေးရှင်းလင်းစွာ ပြန်ဖြေပါ။",
    sampleSubmission:
      "Mingalabar! Thank you for messaging Thiri Bakes. Our 6-piece Vanilla Cupcake Box is 12,000 MMK, and we can deliver across Yangon tomorrow afternoon (2–5 PM). Would you like me to reserve 1 box for you?",
    rubricTemplate: [
      { criterion: "Product & price accuracy", criterionMy: "ဈေးနှုန်းနှင့် အချက်အလက်တိကျမှု", max: 30 },
      { criterion: "Polite, clear tone", criterionMy: "ယဉ်ကျေးရှင်းလင်းမှု", max: 25 },
      { criterion: "Delivery info included", criterionMy: "ပို့ဆောင်ချိန်ဖော်ပြမှု", max: 20 },
      { criterion: "Clear next step / CTA", criterionMy: "အော်ဒါဆက်လက်မှာယူရန် လမ်းညွှန်မှု", max: 25 },
    ],
  },
  {
    id: "task-02",
    skillId: "skill-product-caption",
    dayRange: "Days 4–6",
    title: "Social Media Product Caption",
    titleMy: "ကုန်ပစ္စည်းမိတ်ဆက် Social Media Caption ရေးသားခြင်း",
    durationMinutes: 15,
    microLesson:
      "A strong SME product post has 4 parts: (1) Warm hook, (2) Key product details, (3) Clear price in MMK, (4) Easy pre-order instruction.",
    microLessonMy:
      "ကောင်းမွန်သော ပို့စ်တစ်ခုတွင် (၁) ဆွဲဆောင်မှုရှိသော အစပျိုးစာကြောင်း၊ (၂) ကုန်ပစ္စည်းအသေးစိတ်၊ (၃) ရှင်းလင်းသော ဈေးနှုန်း၊ (၄) မှာယူရန်နည်းလမ်းတို့ ပါဝင်ရမည်။",
    guidedPrompt:
      "Practice writing a short Facebook caption for Thiri Bakes' weekend chocolate cookie box (6 cookies for 5,000 MMK, pre-order today for tomorrow's delivery).",
    guidedPromptMy:
      "Thiri Bakes ၏ စနေ-တနင်္ဂနွေ ချောကလက်ကွတ်ကီးဘူး (၆ ခု - ၅,၀၀၀ ကျပ်၊ ယနေ့ကြိုမှာ မနက်ဖြန်ပို့) အတွက် Caption တိုတစ်ပုဒ် လေ့ကျင့်ရေးသားပါ။",
    assessmentPrompt:
      "Write a short social media product caption for a local bakery using these details: Freshly baked chocolate cookies, 6 pieces for 5,000 MMK, pre-order today for tomorrow's delivery.",
    assessmentPromptMy:
      "အောက်ပါအချက်အလက်များဖြင့် မုန့်ဆိုင်အတွက် Social Media Caption တစ်ပုဒ် ကိုယ်တိုင်ရေးသားပါ — လတ်ဆတ်သော ချောကလက်ကွတ်ကီး ၆ ခု ၅,၀၀၀ ကျပ်၊ ယနေ့ကြိုတင်မှာယူပါက မနက်ဖြန်ပို့ဆောင်ပေးမည်။",
    sampleSubmission:
      "Freshly baked chocolate cookies, made with care for your weekend tea time! Six rich cookies for 5,000 MMK. Pre-order via Messenger today for tomorrow's fresh delivery.",
    rubricTemplate: [
      { criterion: "Product information accuracy", criterionMy: "ကုန်ပစ္စည်းအချက်အလက် တိကျမှု", max: 30 },
      { criterion: "Clarity and communication", criterionMy: "ရှင်းလင်းပြတ်သားမှု", max: 25 },
      { criterion: "Call to action", criterionMy: "မှာယူရန် တိုက်တွန်းချက်", max: 20 },
      { criterion: "Task requirement completion", criterionMy: "သတ်မှတ်ချက်ပြည့်စုံမှု", max: 25 },
    ],
  },
  {
    id: "task-03",
    skillId: "skill-order-recording",
    dayRange: "Days 7–9",
    title: "Structured Customer Order Note",
    titleMy: "ဖောက်သည်အော်ဒါ စနစ်တကျ မှတ်တမ်းတင်ခြင်း",
    durationMinutes: 15,
    microLesson:
      "Never lose an order in chat! Always extract 5 fields: Customer Name, Phone, Item + Qty, Total MMK, and Delivery Township/Time.",
    microLessonMy:
      "အော်ဒါမပျောက်စေရန် အမြဲမှတ်သားရမည့် ၅ ချက် — အမည်၊ ဖုန်းနံပါတ်၊ ပစ္စည်းနှင့်အရေအတွက်၊ စုစုပေါင်းငွေနှင့် ပို့ဆောင်ရမည့်မြို့နယ်/အချိန်။",
    guidedPrompt:
      "Extract a clean order summary from a messy customer chat message.",
    guidedPromptMy:
      "ရှုပ်ထွေးနေသော ဖောက်သည်စာတိုမှ စနစ်ကျသော အော်ဒါမှတ်တမ်းတစ်ခု ထုတ်ယူလေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Convert this message into a clean 5-field order note: 'Hi I am Su Su 09-77123456, send 2 cupcake boxes (12,000 each) to Sanchaung tomorrow 3pm.'",
    assessmentPromptMy:
      "'မင်္ဂလာပါ စုစုပါ 09-77123456၊ ကပ်ကိတ် ၂ ဘူး (တစ်ဘူး ၁၂,၀၀၀) စမ်းချောင်း မနက်ဖြန် ၃ နာရီပို့ပေးပါ' ကို အချက် ၅ ချက်ဖြင့် စနစ်တကျ မှတ်တမ်းတင်ပါ။",
    sampleSubmission:
      "Name: Su Su | Phone: 09-77123456 | Item: Vanilla Cupcake Box x2 | Total: 24,000 MMK | Delivery: Sanchaung, Tomorrow 3:00 PM",
    rubricTemplate: [
      { criterion: "Customer contact accuracy", criterionMy: "ဖောက်သည်အမည်နှင့်ဖုန်း တိကျမှု", max: 25 },
      { criterion: "Item & quantity accuracy", criterionMy: "ပစ္စည်းနှင့်အရေအတွက် တိကျမှု", max: 25 },
      { criterion: "Correct total calculation", criterionMy: "စုစုပေါင်းငွေ တွက်ချက်မှုမှန်ကန်ခြင်း", max: 25 },
      { criterion: "Clear delivery details", criterionMy: "ပို့ဆောင်မည့်နေရာနှင့်အချိန် ပြည့်စုံမှု", max: 25 },
    ],
  },
  {
    id: "task-04",
    skillId: "skill-sheet-basics",
    dayRange: "Days 10–14",
    title: "Daily Sales & Order Sheet Summary",
    titleMy: "နေ့စဉ်အရောင်းစာရင်း အကျဉ်းချုပ်ပြုစုခြင်း",
    durationMinutes: 15,
    microLesson:
      "Small shop owners love clear end-of-day summaries: count total orders, sum total revenue, and flag any unpaid or pending deliveries.",
    microLessonMy:
      "တစ်နေ့တာအရောင်းပြီးဆုံးချိန်တွင် အော်ဒါအရေအတွက်၊ စုစုပေါင်းရောင်းရငွေနှင့် ပို့ရန်ကျန်/ငွေရှင်းရန်ကျန်စာရင်းကို ရှင်းလင်းစွာ ပေါင်းချုပ်ပြသတတ်ရမည်။",
    guidedPrompt:
      "Summarize 3 sample daily orders into total units, total MMK, and pending status.",
    guidedPromptMy:
      "နမူနာအော်ဒါ ၃ ခုကို စုစုပေါင်းအရေအတွက်၊ စုစုပေါင်းငွေနှင့် ပေးချေမှုအခြေအနေအဖြစ် ပေါင်းချုပ်လေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Summarize these 3 orders for the shop owner: (1) 2 cupcake boxes @ 12,000 MMK - Paid; (2) 1 cookie box @ 5,000 MMK - Paid; (3) 1 cupcake box @ 12,000 MMK - Cash on Delivery.",
    assessmentPromptMy:
      "အောက်ပါအော်ဒါ ၃ ခုကို ဆိုင်ရှင်အတွက် စာရင်းပေါင်းချုပ်ပေးပါ — (၁) ကပ်ကိတ် ၂ ဘူး x ၁၂,၀၀၀ (ငွေရှင်းပြီး)၊ (၂) ကွတ်ကီး ၁ ဘူး x ၅,၀၀၀ (ငွေရှင်းပြီး)၊ (၃) ကပ်ကိတ် ၁ ဘူး x ၁၂,၀၀၀ (COD)။",
    sampleSubmission:
      "Daily Summary: 3 Orders (4 boxes total). Total Sales: 41,000 MMK. Paid: 29,000 MMK (2 orders). Pending COD: 12,000 MMK (1 order).",
    rubricTemplate: [
      { criterion: "Order & unit count accuracy", criterionMy: "အော်ဒါအရေအတွက် မှန်ကန်မှု", max: 25 },
      { criterion: "Total revenue accuracy", criterionMy: "စုစုပေါင်းရောင်းရငွေ မှန်ကန်မှု", max: 30 },
      { criterion: "Paid vs. COD separation", criterionMy: "ငွေရှင်းပြီးနှင့် COD ခွဲခြားဖော်ပြမှု", max: 25 },
      { criterion: "Clear owner-ready formatting", criterionMy: "ဆိုင်ရှင်ဖတ်ရလွယ်ကူအောင် စီစဉ်မှု", max: 20 },
    ],
  },
];

export const INITIAL_PASSPORT_ENTRIES: SkillPassportEntry[] = [
  {
    id: "pass-seed-01",
    skillId: "skill-customer-reply",
    taskTitle: "Warm & Clear Customer Reply",
    taskTitleMy: "ဖောက်သည်မေးခွန်းကို နွေးထွေးရှင်းလင်းစွာ ဖြေကြားခြင်း",
    mode: "independent_assessment",
    isPreSeededDemo: true,
    submittedSample:
      "Mingalabar! Thank you for messaging Thiri Bakes. Our 6-piece Vanilla Cupcake Box is 12,000 MMK, and we deliver across Yangon tomorrow (2–5 PM). Would you like me to reserve 1 box for you?",
    score: 90,
    passed: true,
    rubric: [
      { criterion: "Product & price accuracy", criterionMy: "ဈေးနှုန်းနှင့် အချက်အလက်တိကျမှု", score: 28, max: 30 },
      { criterion: "Polite, clear tone", criterionMy: "ယဉ်ကျေးရှင်းလင်းမှု", score: 23, max: 25 },
      { criterion: "Delivery info included", criterionMy: "ပို့ဆောင်ချိန်ဖော်ပြမှု", score: 18, max: 20 },
      { criterion: "Clear next step / CTA", criterionMy: "အော်ဒါဆက်လက်မှာယူရန် လမ်းညွှန်မှု", score: 21, max: 25 },
    ],
    strengths: ["Warm, polite opening", "Clear MMK pricing and Yangon delivery window"],
    improvementTip: "Mention payment options (KBZPay/COD) to save one extra reply.",
    evidenceLabel: "Pre-seeded demo evidence • AI-assessed practice (not an accredited certificate)",
    assessedAt: "2026-12-14",
    source: "demo_fallback",
  },
  {
    id: "pass-seed-02",
    skillId: "skill-order-recording",
    taskTitle: "Structured Customer Order Note",
    taskTitleMy: "ဖောက်သည်အော်ဒါ စနစ်တကျ မှတ်တမ်းတင်ခြင်း",
    mode: "independent_assessment",
    isPreSeededDemo: true,
    submittedSample:
      "Name: Su Su | Phone: 09-77123456 | Item: Vanilla Cupcake Box x2 | Total: 24,000 MMK | Delivery: Sanchaung, Tomorrow 3:00 PM",
    score: 94,
    passed: true,
    rubric: [
      { criterion: "Customer contact accuracy", criterionMy: "ဖောက်သည်အမည်နှင့်ဖုန်း တိကျမှု", score: 24, max: 25 },
      { criterion: "Item & quantity accuracy", criterionMy: "ပစ္စည်းနှင့်အရေအတွက် တိကျမှု", score: 24, max: 25 },
      { criterion: "Correct total calculation", criterionMy: "စုစုပေါင်းငွေ တွက်ချက်မှုမှန်ကန်ခြင်း", score: 24, max: 25 },
      { criterion: "Clear delivery details", criterionMy: "ပို့ဆောင်မည့်နေရာနှင့်အချိန် ပြည့်စုံမှု", score: 22, max: 25 },
    ],
    strengths: ["All 5 required fields neatly extracted", "Accurate 24,000 MMK total"],
    improvementTip: "Add payment status (Paid / COD) to make daily reconciliation faster.",
    evidenceLabel: "Pre-seeded demo evidence • AI-assessed practice (not an accredited certificate)",
    assessedAt: "2026-12-16",
    source: "demo_fallback",
  },
];

export const INITIAL_JOBS: JobListing[] = [
  {
    id: "job-01",
    title: "Online Shop & Facebook Page Assistant",
    titleMy: "အွန်လိုင်းရှော့ပ်နှင့် Facebook Page အကူ",
    employer: "Thiri Bakes (Women-Owned Sample SME)",
    employerType: "women_owned_sme",
    verificationLabel: "Sample Women-Owned SME (Demo)",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 2 hrs/day (flexible blocks)",
    workType: "remote",
    deviceRequired: "smartphone",
    statedPay: "150,000 MMK / month (illustrative • ~2 hrs/day)",
    duties:
      "Reply to Facebook Messenger cake inquiries, write 3 weekly product captions, and log daily Yangon orders.",
    requiredSkillIds: [
      "skill-customer-reply",
      "skill-product-caption",
      "skill-order-recording",
      "skill-sheet-basics",
    ],
    isSampleListing: true,
  },
  {
    id: "job-02",
    title: "Weekend Product Caption & Reply Helper",
    titleMy: "စနေ-တနင်္ဂနွေ Caption နှင့် မက်ဆေ့ချ်အကူ",
    employer: "Shwe Padauk Handmade Crafts (Sample SME)",
    employerType: "women_owned_sme",
    verificationLabel: "Sample Women-Owned SME (Demo)",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 1 hr/day (Fri–Sun)",
    workType: "part_time",
    deviceRequired: "smartphone",
    statedPay: "12,000 MMK / shift (illustrative)",
    duties:
      "Draft short Burmese/English captions for woven bags and answer weekend price/shipping questions.",
    requiredSkillIds: ["skill-customer-reply", "skill-product-caption"],
    isSampleListing: true,
  },
  {
    id: "job-03",
    title: "Remote Order Sheet & Inbox Coordinator",
    titleMy: "အွန်လိုင်းအော်ဒါစာရင်းနှင့် Inbox စီမံခန့်ခွဲသူ",
    employer: "Mya Studio & Pantry (Sample SME)",
    employerType: "verified_sme",
    verificationLabel: "Sample Verified Local SME (Demo)",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 90 mins/day (flexible)",
    workType: "remote",
    deviceRequired: "smartphone",
    statedPay: "120,000 MMK / month (illustrative • ~90 mins/day)",
    duties:
      "Record incoming pre-orders from Messenger and send a clean end-of-day sales summary.",
    requiredSkillIds: ["skill-order-recording", "skill-sheet-basics"],
    isSampleListing: true,
  },
];

export const LATEST_CREATIONS = [
  {
    id: "c1",
    title: "Vanilla cupcake box",
    titleMy: "ဗနီလာကပ်ကိတ်ဘူး",
    creator: "Thiri Bakes • Yangon",
    price: "12,000 MMK",
    tag: "Baking & Shop",
    emoji: "🧁",
  },
  {
    id: "c2",
    title: "Weekend cookie launch post",
    titleMy: "ကွတ်ကီးမိတ်ဆက် Caption နမူနာ",
    creator: "Ma Aye • Skill Passport Sample",
    price: "Score 92/100",
    tag: "Copywriting",
    emoji: "🍪",
  },
];

export function computeSkillMatch(
  completedSkillIds: SkillId[],
  requiredSkillIds: SkillId[]
) {
  const completedSet = new Set(completedSkillIds);
  const matched = requiredSkillIds.filter((id) => completedSet.has(id));
  const missing = requiredSkillIds.filter((id) => !completedSet.has(id));
  const coveragePercent =
    requiredSkillIds.length === 0
      ? 100
      : Math.round((matched.length / requiredSkillIds.length) * 100);

  return {
    matched,
    missing,
    coveragePercent,
  };
}

/**
 * Deterministic rule layer: ALWAYS runs before AI so explicit upfront-fee
 * or sensitive credential traps are rejected immediately and predictably.
 */
export function runDeterministicSafetyRules(
  title: string,
  description: string,
  pay: string
): SafetyCheckResult | null {
  const combined = `${title} ${description} ${pay}`.toLowerCase();
  const violations: string[] = [];

  const upfrontFeePatterns = [
    /deposit/i,
    /registration fee/i,
    /upfront fee/i,
    /pay.*to apply/i,
    /transfer.*mmk.*start/i,
    /starter fee/i,
    /စပေါ်ငွေ/,
    /ကြိုတင်ငွေ/,
    /လျှောက်လွှာကြေး/,
    /ဝင်ကြေး/,
  ];

  if (upfrontFeePatterns.some((re) => re.test(combined))) {
    violations.push(
      "Prohibited upfront/registration/deposit fee request detected (violates Yaung Ni Zero-Fee Policy)."
    );
  }

  const credentialPatterns = [
    /bank pin/i,
    /kbzpay pin/i,
    /wavepay pin/i,
    /otp code/i,
    /send your nrc photo/i,
    /ဘဏ်လျှို့ဝှက်နံပါတ်/,
  ];

  if (credentialPatterns.some((re) => re.test(combined))) {
    violations.push(
      "Prohibited request for sensitive financial PIN, OTP, or unencrypted ID photos."
    );
  }

  if (violations.length > 0) {
    return {
      decision: "rejected",
      deterministicViolations: violations,
      aiContextualFlags: [],
      statusLabel: "Rejected — Prohibited Policy Violation",
      statusLabelMy: "ပယ်ချလိုက်ပါပြီ — ကြိုတင်ငွေ သို့မဟုတ် မလုံခြုံသောတောင်းဆိုချက်",
      disclaimer:
        "Deterministic safety rules block prohibited fee/credential requests automatically. Screening reduces risk but cannot guarantee safety.",
      source: "demo_fallback",
    };
  }

  return null;
}
