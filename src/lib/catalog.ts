import {
  CommunityCreation,
  FlagshipSkillId,
  JobListing,
  MicroTask,
  SafetyCheckResult,
  SkillId,
  SkillPassportEntry,
  SkillTrack,
  UserProfile,
} from "./types";

export const FLAGSHIP_SKILL_IDS: FlagshipSkillId[] = [
  "skill-customer-reply",
  "skill-product-caption",
  "skill-order-recording",
  "skill-sheet-basics",
];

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
  "skill-menu-pricing": {
    en: "Fair MMK Menu Pricing",
    my: "မျှတသော မီနူးဈေးနှုန်း သတ်မှတ်ခြင်း",
  },
  "skill-preorder-policy": {
    en: "Clear Pre-Order Policy",
    my: "ကြိုတင်မှာယူမှု စည်းကမ်းရေးသားခြင်း",
  },
  "skill-product-photo-brief": {
    en: "Smartphone Product Photo Plan",
    my: "ဖုန်းဖြင့် ကုန်ပစ္စည်းဓာတ်ပုံ ရိုက်ကူးခြင်း",
  },
  "skill-daily-cashbook": {
    en: "Daily Cashbook Log",
    my: "နေ့စဉ် ဝင်ငွေ/ထွက်ငွေ မှတ်တမ်း",
  },
  "skill-weekly-profit": {
    en: "Weekly Profit Summary",
    my: "အပတ်စဉ် အမြတ်အစွန်း ပေါင်းချုပ်",
  },
  "skill-safe-payments": {
    en: "Safe Payments & Scam Check",
    my: "လုံခြုံသော ငွေပေးချေမှုနှင့် လိမ်လည်မှုစစ်ဆေးခြင်း",
  },
  "skill-craft-story": {
    en: "Artisan Story Listing",
    my: "လက်မှုလက်ရာ ဇာတ်လမ်းမိတ်ဆက်",
  },
  "skill-packaging-care": {
    en: "Packaging & Care Card",
    my: "ထုပ်ပိုးမှုနှင့် ထိန်းသိမ်းနည်းကတ်",
  },
  "skill-custom-order-quote": {
    en: "Custom Order Quote & Timeline",
    my: "စိတ်ကြိုက်အော်ဒါ ဈေးနှုန်းနှင့် အချိန်သတ်မှတ်ခြင်း",
  },
  "skill-complaint-reply": {
    en: "Calm Complaint & Refund Reply",
    my: "ဖောက်သည်မကျေနပ်ချက်ကို ယဉ်ကျေးစွာဖြေရှင်းခြင်း",
  },
  "skill-followup-message": {
    en: "Post-Delivery Follow-Up",
    my: "ပို့ဆောင်ပြီးနောက် ဖောက်သည်မေးမြန်းစာ",
  },
  "skill-delivery-coordination": {
    en: "Delivery Rider Handoff Brief",
    my: "ပို့ဆောင်ရေး Rider လွှဲပြောင်းစာရင်း",
  },
  "skill-invoice-receipt": {
    en: "Digital Receipt & Invoice",
    my: "ဒစ်ဂျစ်တယ် ငွေလက်ခံဖြတ်ပိုင်း ပြုစုခြင်း",
  },
  "skill-inventory-tracker": {
    en: "Stock & Low-Stock Alert",
    my: "ကုန်ပစ္စည်းလက်ကျန် စစ်ဆေးမှတ်တမ်းတင်ခြင်း",
  },
  "skill-meeting-notes": {
    en: "Action Notes from Voice/Chat",
    my: "အသံဖိုင်/စာတိုမှ လုပ်ငန်းအချက်အလက် ထုတ်ယူခြင်း",
  },
  "skill-video-hook": {
    en: "15-Second Product Reel Script",
    my: "၁၅ စက္ကန့် ကုန်ပစ္စည်းဗီဒီယိုတို ဇာတ်ညွှန်း",
  },
  "skill-live-checklist": {
    en: "Live-Sell Prep Sheet",
    my: "Live ရောင်းချမှု ကြိုတင်ပြင်ဆင်စာရင်း",
  },
  "skill-bundle-offer": {
    en: "Seasonal Bundle & Promo Post",
    my: "ရာသီအလိုက် အတွဲလိုက် ပရိုမိုးရှင်းပို့စ်",
  },
};

export const SKILL_TRACKS: SkillTrack[] = [
  {
    id: "track-online-shop",
    category: "Online Shop",
    title: "SME Online Shop & Social Media Assistant",
    titleMy: "SME အွန်လိုင်းဆိုင်နှင့် Social Media အကူ",
    subtitle:
      "Flagship 14-day beginner sprint mapped directly to remote SME micro-jobs.",
    subtitleMy:
      "အိမ်မှလုပ်ကိုင်နိုင်သော SME အချိန်ပိုင်းအလုပ်များနှင့် တိုက်ရိုက်ချိတ်ဆက်ထားသည့် ၁၄ ရက်တာ သင်တန်း။",
    durationLabel: "4 skill checks · 15 min/day",
    durationLabelMy: "သင်ခန်းစာ ၄ ခု · တစ်နေ့ ၁၅ မိနစ်",
    sdgTag: "SDG 5.b · Flagship",
    isFlagship: true,
    skillIds: [
      "skill-customer-reply",
      "skill-product-caption",
      "skill-order-recording",
      "skill-sheet-basics",
    ],
  },
  {
    id: "track-home-bakery",
    category: "Food Business",
    title: "Home Bakery & Food Storefront",
    titleMy: "အိမ်တွင်းမုန့်ဖုတ်နှင့် အစားအစာဆိုင် စတင်ခြင်း",
    subtitle:
      "Price homemade batches fairly, set deposit-free pre-order rules, and showcase dishes from your phone.",
    subtitleMy:
      "အိမ်လုပ်မုန့်များကို အမြတ်ကျန်အောင် ဈေးသတ်မှတ်နည်း၊ ကြိုမှာစနစ်နှင့် ဖုန်းဓာတ်ပုံရိုက်နည်းများ။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 5.5 · Women Entrepreneurs",
    skillIds: [
      "skill-menu-pricing",
      "skill-preorder-policy",
      "skill-product-photo-brief",
    ],
  },
  {
    id: "track-finance-safety",
    category: "Finance & Safety",
    title: "Women's SME Bookkeeping & Scam Safety",
    titleMy: "အမျိုးသမီး SME စာရင်းကိုင်နှင့် အွန်လိုင်းလုံခြုံရေး",
    subtitle:
      "Separate household and shop cashflow, calculate weekly profit, and spot fake payment slips or fee scams.",
    subtitleMy:
      "အိမ်သုံးငွေနှင့် ဆိုင်ငွေခွဲခြားနည်း၊ အပတ်စဉ်အမြတ်တွက်နည်းနှင့် အွန်လိုင်းလိမ်လည်မှု ကာကွယ်နည်း။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 8 · Financial Resilience",
    skillIds: [
      "skill-daily-cashbook",
      "skill-weekly-profit",
      "skill-safe-payments",
    ],
  },
  {
    id: "track-handmade-crafts",
    category: "Crafts",
    title: "Handmade Crafts & Artisan Storefront",
    titleMy: "လက်မှုပညာနှင့် အွန်လိုင်းလက်ရာဆိုင်",
    subtitle:
      "Tell the story behind woven or handmade goods and write care cards that build repeat buyers.",
    subtitleMy:
      "လက်ရက်/လက်မှုပစ္စည်းများ၏ တန်ဖိုးကို ဖော်ပြနည်းနှင့် ဖောက်သည်ယုံကြည်မှုတည်ဆောက်နည်း။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 5.1 · Creative Income",
    skillIds: [
      "skill-craft-story",
      "skill-packaging-care",
      "skill-custom-order-quote",
    ],
  },
  {
    id: "track-customer-care",
    category: "Customer Care",
    title: "Customer Care & Repeat Buyers",
    titleMy: "ဖောက်သည်ဝန်ဆောင်မှုနှင့် အမြဲတမ်းဖောက်သည် တည်ဆောက်ခြင်း",
    subtitle:
      "Handle delayed parcels calmly, coordinate local riders clearly, and turn first-time shoppers into repeat buyers.",
    subtitleMy:
      "ဖောက်သည်မကျေနပ်ချက်များကို ယဉ်ကျေးစွာဖြေရှင်းနည်း၊ ပို့ဆောင်ရေးစီမံနည်းနှင့် အမြဲတမ်းဖောက်သည်ဖြစ်အောင် ထိန်းသိမ်းနည်း။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 8 · Service Skills",
    skillIds: [
      "skill-complaint-reply",
      "skill-followup-message",
      "skill-delivery-coordination",
    ],
  },
  {
    id: "track-digital-office",
    category: "Digital Office",
    title: "Remote Admin & Spreadsheet Assistant",
    titleMy: "အွန်လိုင်းရုံးအကူနှင့် စာရင်းဇယား ကျွမ်းကျင်မှု",
    subtitle:
      "Send tidy digital receipts, track daily stock levels, and turn busy chat updates into clear team action notes.",
    subtitleMy:
      "ငွေလက်ခံဖြတ်ပိုင်းပြုစုနည်း၊ ကုန်ပစ္စည်းလက်ကျန်စစ်ဆေးနည်းနှင့် အလုပ်အစီအစဉ်မှတ်စု ထုတ်ယူနည်းများ။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 5.b · Remote Work",
    skillIds: [
      "skill-invoice-receipt",
      "skill-inventory-tracker",
      "skill-meeting-notes",
    ],
  },
  {
    id: "track-short-video",
    category: "Content & Video",
    title: "Short-Form Video & Live-Sell Prep",
    titleMy: "ဗီဒီယိုတိုနှင့် Live ရောင်းချမှု ပြင်ဆင်ခြင်း",
    subtitle:
      "Script punchy 15-second phone reels, plan calm 30-minute live-sell sessions, and craft profitable weekend bundles.",
    subtitleMy:
      "ဖုန်းဖြင့် ၁၅ စက္ကန့်ဗီဒီယိုတို ဇာတ်ညွှန်းရေးနည်း၊ Live ရောင်းချမှုစီစဉ်နည်းနှင့် အတွဲလိုက်ပရိုမိုးရှင်း ဖန်တီးနည်း။",
    durationLabel: "3 skill checks · 15 min/lesson",
    durationLabelMy: "သင်ခန်းစာ ၃ ခု · ၁၅ မိနစ်စီ",
    sdgTag: "SDG 5.5 · Digital Marketing",
    skillIds: [
      "skill-video-hook",
      "skill-live-checklist",
      "skill-bundle-offer",
    ],
  },
];

export const DEMO_MA_AYE_PROFILE: UserProfile = {
  name: "Ma Aye",
  nameMy: "မအေး",
  bio: "4-year career gap • 60 mins/day in 15-min blocks • Smartphone learner",
  bioMy: "၄ နှစ် အလုပ်နားထားသူ • တစ်နေ့ ၆၀ မိနစ် (၁၅ မိနစ်ပိုင်း) • ဖုန်းဖြင့်လေ့လာသူ",
  isDemoProfile: true,
  dailyTotalMinutes: 60,
  uninterruptedBlockMinutes: 15,
  device: "smartphone",
  interestTrack: "SME Online Shop & Social Media Assistant",
  completedSkillIds: ["skill-customer-reply", "skill-order-recording"],
  paused: false,
};

export const CURATED_TASKS: MicroTask[] = [
  // ---- TRACK 1: SME ONLINE SHOP (FLAGSHIP 4 SKILLS) ----
  {
    id: "task-01",
    trackId: "track-online-shop",
    skillId: "skill-customer-reply",
    dayRange: "Days 1–3",
    title: "Warm & Clear Customer Reply",
    titleMy: "ဖောက်သည်မေးခွန်းကို နွေးထွေးရှင်းလင်းစွာ ဖြေကြားခြင်း",
    durationMinutes: 15,
    level: "Beginner",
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
    trackId: "track-online-shop",
    skillId: "skill-product-caption",
    dayRange: "Days 4–6",
    title: "Social Media Product Caption",
    titleMy: "ကုန်ပစ္စည်းမိတ်ဆက် Social Media Caption ရေးသားခြင်း",
    durationMinutes: 15,
    level: "Beginner",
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
    trackId: "track-online-shop",
    skillId: "skill-order-recording",
    dayRange: "Days 7–9",
    title: "Structured Customer Order Note",
    titleMy: "ဖောက်သည်အော်ဒါ စနစ်တကျ မှတ်တမ်းတင်ခြင်း",
    durationMinutes: 15,
    level: "Beginner",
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
    trackId: "track-online-shop",
    skillId: "skill-sheet-basics",
    dayRange: "Days 10–14",
    title: "Daily Sales & Order Sheet Summary",
    titleMy: "နေ့စဉ်အရောင်းစာရင်း အကျဉ်းချုပ်ပြုစုခြင်း",
    durationMinutes: 15,
    level: "Beginner",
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

  // ---- TRACK 2: HOME BAKERY & FOOD STOREFRONT ----
  {
    id: "task-05",
    trackId: "track-home-bakery",
    skillId: "skill-menu-pricing",
    dayRange: "Lesson 1",
    title: "Costing & Fair MMK Menu Pricing",
    titleMy: "ကုန်ကျစရိတ်တွက်ချက်၍ မျှတသော ဈေးနှုန်းသတ်မှတ်ခြင်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Never underprice your labor! Add ingredients + packaging + electricity/gas, then add a 35–45% margin for your skill and time.",
    microLessonMy:
      "မိမိလုပ်အားခကို မမေ့ပါနှင့်။ ကုန်ကြမ်း + ထုပ်ပိုးခ + မီး/ဂတ်စ်စရိတ်ကို ပေါင်းပြီး အမြတ် ၃၅–၄၅% ထည့်တွက်ပါ။",
    guidedPrompt:
      "A batch of 4 banana bread loaves costs 16,000 MMK in ingredients and 2,000 MMK in boxes. Ask NiNi how to calculate cost per loaf and fair selling price.",
    guidedPromptMy:
      "ငှက်ပျောကိတ် ၄ လုံးအတွက် ကုန်ကြမ်း ၁၆,၀၀၀ ကျပ်နှင့် ဘူးခ ၂,၀၀၀ ကျပ်ကုန်ပါက တစ်လုံးဈေးနှုန်းတွက်နည်းကို NiNi ကိုမေးပါ။",
    assessmentPrompt:
      "Calculate the cost per loaf and propose a fair selling price (with ~40% margin) for 4 homemade banana bread loaves: Ingredients 16,000 MMK + Boxes 2,000 MMK + Gas/Time 2,000 MMK.",
    assessmentPromptMy:
      "အိမ်လုပ်ငှက်ပျောကိတ် ၄ လုံး (ကုန်ကြမ်း ၁၆,၀၀၀ + ဘူး ၂,၀၀၀ + ဂတ်စ်/အချိန် ၂,၀၀၀) အတွက် တစ်လုံးကုန်ကျစရိတ်နှင့် ၄၀% အမြတ်ပါ ရောင်းဈေးကို တွက်ပြပါ။",
    sampleSubmission:
      "Total batch cost: 20,000 MMK (5,000 MMK per loaf). Adding a 40% margin (2,000 MMK), the fair selling price is 7,000 MMK per loaf, earning 8,000 MMK net profit per batch.",
    rubricTemplate: [
      { criterion: "Accurate unit cost calculation", criterionMy: "တစ်ခုချင်း ကုန်ကျစရိတ် မှန်ကန်မှု", max: 30 },
      { criterion: "Fair profit margin included", criterionMy: "မျှတသော အမြတ်ထည့်တွက်မှု", max: 25 },
      { criterion: "Clear customer-ready MMK price", criterionMy: "ရှင်းလင်းသော ရောင်းဈေးဖော်ပြမှု", max: 25 },
      { criterion: "Brief profit summary", criterionMy: "အမြတ်အကျဉ်းချုပ် ရှင်းလင်းမှု", max: 20 },
    ],
  },
  {
    id: "task-06",
    trackId: "track-home-bakery",
    skillId: "skill-preorder-policy",
    dayRange: "Lesson 2",
    title: "Friendly Pre-Order & Delivery Policy",
    titleMy: "ရှင်းလင်းသော ကြိုတင်မှာယူမှုနှင့် ပို့ဆောင်မှုစည်းကမ်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Clear boundaries protect your caregiving time! State your order cutoff time, baking days, delivery fee, and payment options (COD / KBZPay) in 4 short lines.",
    microLessonMy:
      "မိသားစုအချိန်ကို ကာကွယ်ရန် အော်ဒါပိတ်ချိန်၊ မုန့်ဖုတ်ရက်၊ ပို့ခနှင့် ငွေချေနည်း (COD / KBZPay) ကို ရှင်းလင်းစွာ ကြိုတင်ဖော်ပြပါ။",
    guidedPrompt:
      "Draft a polite 4-line pre-order notice for a weekend home kitchen so customers know when to order.",
    guidedPromptMy:
      "စနေ-တနင်္ဂနွေ အိမ်တွင်းမုန့်ဆိုင်အတွက် ဖောက်သည်များ နားလည်လွယ်မည့် ကြိုမှာစည်းကမ်း ၄ ကြောင်း လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a short, friendly pre-order policy for your home bakery: Orders close Friday 6 PM, fresh delivery Saturday 2–5 PM (2,000 MMK Yangon delivery), COD or KBZPay accepted.",
    assessmentPromptMy:
      "သောကြာ ညနေ ၆ နာရီ အော်ဒါပိတ်၊ စနေ နေ့လယ် ၂–၅ နာရီပို့ (ရန်ကုန်ပို့ခ ၂,၀၀၀ ကျပ်)၊ COD သို့မဟုတ် KBZPay လက်ခံကြောင်း ယဉ်ကျေးသော ကြိုမှာစည်းကမ်းရေးပါ။",
    sampleSubmission:
      "How to Pre-Order: (1) Orders close every Friday at 6:00 PM. (2) Freshly baked & delivered Saturday 2–5 PM. (3) Yangon delivery fee: 2,000 MMK. (4) Pay via COD or KBZPay upon confirmation.",
    rubricTemplate: [
      { criterion: "Order cutoff time clear", criterionMy: "အော်ဒါပိတ်ချိန် တိကျမှု", max: 25 },
      { criterion: "Delivery window & fee stated", criterionMy: "ပို့ဆောင်ချိန်နှင့် ပို့ခဖော်ပြမှု", max: 25 },
      { criterion: "Payment options included", criterionMy: "ငွေပေးချေနည်း ပါဝင်မှု", max: 25 },
      { criterion: "Warm, respectful tone", criterionMy: "နွေးထွေးယဉ်ကျေးမှု", max: 25 },
    ],
  },
  {
    id: "task-07",
    trackId: "track-home-bakery",
    skillId: "skill-product-photo-brief",
    dayRange: "Lesson 3",
    title: "Smartphone Product Photo & Caption Plan",
    titleMy: "ဖုန်းဖြင့် ကုန်ပစ္စည်းဓာတ်ပုံနှင့် မိတ်ဆက်စာစီစဉ်ခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "No studio needed! Use soft window daylight, a clean neutral cloth background, one close-up texture shot, and one box shot showing exact portion size.",
    microLessonMy:
      "စတူဒီယိုမလိုပါ။ ပြတင်းပေါက်သဘာဝအလင်းရောင်၊ ရိုးရှင်းသောနောက်ခံအခင်း၊ အနီးကပ်ပုံတစ်ပုံနှင့် ဘူးအရွယ်အစားပြပုံတစ်ပုံ ရိုက်ပါ။",
    guidedPrompt:
      "Plan a 2-photo smartphone shoot near a window for homemade steamed buns or cookies.",
    guidedPromptMy:
      "အိမ်လုပ်မုန့်များအတွက် ပြတင်းပေါက်အလင်းရောင်ဖြင့် ဖုန်းဓာတ်ပုံ ၂ ပုံ ရိုက်ကူးရန် အစီအစဉ်ဆွဲပါ။",
    assessmentPrompt:
      "Write a quick 3-point smartphone photo plan + 1-line caption for a 6-piece homemade brownie box (8,000 MMK): specify lighting, background, and 2 angles.",
    assessmentPromptMy:
      "ဘရောင်းနီ ၆ ခုဘူး (၈,၀၀၀ ကျပ်) အတွက် အလင်းရောင်၊ နောက်ခံနှင့် ဓာတ်ပုံရှုထောင့် ၂ ခုပါဝင်သော အစီအစဉ်နှင့် Caption တစ်ကြောင်းရေးပါ။",
    sampleSubmission:
      "Photo Plan: (1) Natural morning window light from the side. (2) Clean cream linen cloth + wooden plate. (3) Shot 1: top-down full 6-piece box; Shot 2: 45-degree close-up showing fudgy center. Caption: Rich homemade brownies — 6 pieces for 8,000 MMK, baked fresh to order!",
    rubricTemplate: [
      { criterion: "Natural lighting setup", criterionMy: "သဘာဝအလင်းရောင် အသုံးပြုမှု", max: 25 },
      { criterion: "Clean background styling", criterionMy: "သပ်ရပ်သော နောက်ခံပြင်ဆင်မှု", max: 25 },
      { criterion: "Two clear camera angles", criterionMy: "ရှုထောင့် ၂ မျိုး ရှင်းလင်းမှု", max: 25 },
      { criterion: "Matching price caption", criterionMy: "ဈေးနှုန်းပါ Caption ကိုက်ညီမှု", max: 25 },
    ],
  },

  // ---- TRACK 3: WOMEN'S SME BOOKKEEPING & SCAM SAFETY ----
  {
    id: "task-08",
    trackId: "track-finance-safety",
    skillId: "skill-daily-cashbook",
    dayRange: "Lesson 1",
    title: "Household vs. Shop Daily Cashbook",
    titleMy: "အိမ်သုံးငွေနှင့် ဆိုင်ငွေခွဲခြား မှတ်တမ်းတင်ခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Mixing family groceries with shop cash hides real profit. Log only business Money In and business Money Out, and mark household drawings separately.",
    microLessonMy:
      "အိမ်သုံးစရိတ်နှင့် ဆိုင်ငွေရောထွေးပါက အမြတ်မသိနိုင်ပါ။ ဆိုင်ဝင်ငွေ၊ ဆိုင်ထွက်ငွေနှင့် အိမ်သုံးထုတ်ယူငွေကို ခွဲမှတ်ပါ။",
    guidedPrompt:
      "Sort 4 daily cash movements into Shop Income, Shop Expense, and Household Drawing.",
    guidedPromptMy:
      "တစ်နေ့တာ ငွေအဝင်အထွက် ၄ ခုကို ဆိုင်ဝင်ငွေ၊ ဆိုင်စရိတ်နှင့် အိမ်သုံးငွေအဖြစ် ခွဲခြားလေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Create a clean daily cashbook from these 4 items: Sales +45,000 MMK; Flour & packaging -18,000 MMK; Delivery rider -4,000 MMK; Family dinner groceries -7,000 MMK. Show Shop Net Cash separately from Household Drawing.",
    assessmentPromptMy:
      "အရောင်း +၄၅,၀၀၀၊ ဂျုံနှင့်ဘူး -၁၈,၀၀၀၊ ပို့ဆောင်ခ -၄,၀၀၀၊ အိမ်သုံးဟင်းဖိုး -၇,၀၀၀ ကို ဆိုင်အသားတင်ငွေနှင့် အိမ်သုံးငွေခွဲ၍ စာရင်းပြုစုပါ။",
    sampleSubmission:
      "Shop Income: +45,000 MMK | Shop Expenses: -22,000 MMK (Flour/boxes 18,000 + Rider 4,000) | Shop Net Cash: +23,000 MMK. Household Drawing (separate): -7,000 MMK. Cash Remaining: 16,000 MMK.",
    rubricTemplate: [
      { criterion: "Accurate shop income & expenses", criterionMy: "ဆိုင်ဝင်ငွေနှင့် စရိတ်တိကျမှု", max: 30 },
      { criterion: "Household expense separated", criterionMy: "အိမ်သုံးငွေ ခွဲခြားဖော်ပြမှု", max: 30 },
      { criterion: "Correct shop net cash", criterionMy: "ဆိုင်အသားတင်ငွေ မှန်ကန်မှု", max: 20 },
      { criterion: "Readable bookkeeping layout", criterionMy: "ဖတ်ရလွယ်ကူသော စာရင်းပုံစံ", max: 20 },
    ],
  },
  {
    id: "task-09",
    trackId: "track-finance-safety",
    skillId: "skill-weekly-profit",
    dayRange: "Lesson 2",
    title: "Weekly Profit & Restock Budget",
    titleMy: "အပတ်စဉ် အမြတ်အစွန်းနှင့် ကုန်ကြမ်းပြန်ဝယ်ရန် ဘတ်ဂျက်",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "At week's end, split net profit into 3 simple buckets: Restock/Tools (50%), Family Paycheck (35%), and Emergency Savings (15%).",
    microLessonMy:
      "အပတ်ကုန်တိုင်း အသားတင်အမြတ်ကို ကုန်ကြမ်းပြန်ဝယ်ရန် (၅၀%)၊ မိသားစုသုံး (၃၅%) နှင့် အရေးပေါ်စုငွေ (၁၅%) ဟု ခွဲဝေပါ။",
    guidedPrompt:
      "Calculate weekly profit from 180,000 MMK sales and 100,000 MMK expenses, then divide into savings and restock.",
    guidedPromptMy:
      "တစ်ပတ်ရောင်းရငွေ ၁၈၀,၀၀၀ နှင့် ကုန်ကျစရိတ် ၁၀၀,၀၀၀ မှ အမြတ်ကို ခွဲဝေတွက်ချက်လေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Your shop made 180,000 MMK in weekly sales with 100,000 MMK in total costs. Compute weekly net profit and allocate 50% Restock, 35% Family Income, and 15% Emergency Savings.",
    assessmentPromptMy:
      "တစ်ပတ်အရောင်း ၁၈၀,၀၀၀ ကျပ်နှင့် စရိတ် ၁၀၀,၀၀၀ ကျပ်မှ အသားတင်အမြတ်ကိုတွက်၍ ကုန်ကြမ်း ၅၀%၊ မိသားစု ၃၅% နှင့် စုငွေ ၁၅% ခွဲဝေပြပါ။",
    sampleSubmission:
      "Weekly Net Profit: 80,000 MMK (180,000 - 100,000). Allocation: Restock (50%) = 40,000 MMK | Family Income (35%) = 28,000 MMK | Emergency Savings (15%) = 12,000 MMK.",
    rubricTemplate: [
      { criterion: "Correct weekly net profit", criterionMy: "အပတ်စဉ် အမြတ်မှန်ကန်မှု", max: 30 },
      { criterion: "Accurate 50/35/15 split", criterionMy: "၅၀/၃၅/၁၅ ခွဲဝေတွက်ချက်မှု မှန်ကန်ခြင်း", max: 35 },
      { criterion: "Clear MMK amounts", criterionMy: "ကျပ်ပမာဏ ရှင်းလင်းမှု", max: 20 },
      { criterion: "Concise weekly summary", criterionMy: "အကျဉ်းချုပ် ပြည့်စုံမှု", max: 15 },
    ],
  },
  {
    id: "task-10",
    trackId: "track-finance-safety",
    skillId: "skill-safe-payments",
    dayRange: "Lesson 3",
    title: "Digital Payment & Job Scam Check",
    titleMy: "ဒစ်ဂျစ်တယ်ငွေပေးချေမှုနှင့် အလုပ်လိမ်လည်မှု စစ်ဆေးခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Three golden safety rules: (1) Never pay a deposit or registration fee to get a job, (2) Never share KBZPay/WavePay PINs or OTPs, (3) Always check your own wallet app balance—not just a screenshot.",
    microLessonMy:
      "လုံခြုံရေးစည်းမျဉ်း ၃ ချက် — (၁) အလုပ်ရရန် ကြိုတင်ငွေ/စပေါ်ငွေ လုံးဝမပေးပါနှင့်၊ (၂) PIN နှင့် OTP မမျှဝေပါနှင့်၊ (၃) Screenshot တစ်ခုတည်းမယုံဘဲ မိမိအကောင့်ထဲ ငွေဝင်မဝင် စစ်ပါ။",
    guidedPrompt:
      "Spot the red flags in a suspicious online job message asking for a 20,000 MMK starter deposit and OTP.",
    guidedPromptMy:
      "စပေါ်ငွေ ၂၀,၀၀၀ ကျပ်နှင့် OTP တောင်းသော သံသယဖြစ်ဖွယ် အလုပ်မက်ဆေ့ချ်မှ အန္တရာယ်လက္ခဏာများကို ရှာဖွေလေ့ကျင့်ပါ။",
    assessmentPrompt:
      "A stranger messages: 'Easy typing job 400,000 MMK/week! Transfer 20,000 MMK registration deposit and send your KBZPay OTP to activate.' List 3 red flags and write a safe 1-line refusal.",
    assessmentPromptMy:
      "'တစ်ပတ် ၄ သိန်းရ စာရိုက်အလုပ်! ဝင်ကြေး ၂၀,၀၀၀ လွှဲပြီး KBZPay OTP ပေးပါ' ဟု စာပို့လာပါက အန္တရာယ်အချက် ၃ ချက်နှင့် လုံခြုံစွာငြင်းပယ်စာ ၁ ကြောင်းရေးပါ။",
    sampleSubmission:
      "Red Flags: (1) Demands a 20,000 MMK upfront registration deposit. (2) Asks for a private KBZPay OTP code. (3) Promises unrealistic easy pay (400,000 MMK/week). Safe Refusal: I do not pay upfront job fees or share OTP codes; I am blocking and reporting this listing.",
    rubricTemplate: [
      { criterion: "Identifies upfront-fee trap", criterionMy: "ကြိုတင်ငွေတောင်းမှုကို ဖော်ထုတ်နိုင်ခြင်း", max: 30 },
      { criterion: "Identifies OTP/PIN risk", criterionMy: "OTP/PIN အန္တရာယ်ကို သိရှိခြင်း", max: 30 },
      { criterion: "Spots unrealistic pay claim", criterionMy: "မဖြစ်နိုင်သော လစာမက်လုံးကို သတိပြုခြင်း", max: 20 },
      { criterion: "Clear, safe refusal action", criterionMy: "လုံခြုံစွာ ငြင်းပယ်/တိုင်ကြားနိုင်ခြင်း", max: 20 },
    ],
  },

  // ---- TRACK 4: HANDMADE CRAFTS & ARTISAN STOREFRONT ----
  {
    id: "task-11",
    trackId: "track-handmade-crafts",
    skillId: "skill-craft-story",
    dayRange: "Lesson 1",
    title: "Artisan Story Product Listing",
    titleMy: "လက်မှုလက်ရာ ဇာတ်လမ်းနှင့် ကုန်ပစ္စည်းမိတ်ဆက်",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Buyers pay more when they feel the human craft: share who made it, the material/size, how long it took, the MMK price, and how to order.",
    microLessonMy:
      "လက်မှုပစ္စည်း၏ တန်ဖိုးကို ဖောက်သည်ခံစားနိုင်ရန် ဖန်တီးသူ၊ ပစ္စည်းအမျိုးအစား/အရွယ်အစား၊ ဈေးနှုန်းနှင့် မှာယူနည်းကို ဖော်ပြပါ။",
    guidedPrompt:
      "Write a warm product listing for a handwoven cotton tote bag made by a Mandalay artisan.",
    guidedPromptMy:
      "မန္တလေးလက်မှုပညာရှင် ဖန်တီးသော လက်ရက်ချည်အိတ်အတွက် နွေးထွေးသော မိတ်ဆက်စာ လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a short storefront listing for a handwoven natural-dye cotton tote bag (size 14×16 in, fits a laptop, 18,500 MMK, 5-day nationwide delivery).",
    assessmentPromptMy:
      "သဘာဝဆေးဆိုး လက်ရက်ချည်အိတ် (၁၄×၁၆ လက်မ၊ Laptop ဆံ့၊ ၁၈,၅၀၀ ကျပ်၊ တစ်နိုင်ငံလုံး ၅ ရက်အတွင်းပို့) အတွက် မိတ်ဆက်စာရေးပါ။",
    sampleSubmission:
      "Handwoven with natural-dyed Myanmar cotton by our women's craft circle! Spacious 14×16 inch everyday tote that fits a laptop comfortably. 18,500 MMK with 5-day nationwide delivery — message us to reserve your color.",
    rubricTemplate: [
      { criterion: "Authentic artisan story", criterionMy: "လက်မှုတန်ဖိုး ဖော်ပြနိုင်မှု", max: 25 },
      { criterion: "Material & size accuracy", criterionMy: "အရွယ်အစားနှင့် ပစ္စည်းတိကျမှု", max: 25 },
      { criterion: "Clear MMK price & delivery", criterionMy: "ဈေးနှုန်းနှင့် ပို့ဆောင်ချိန်ရှင်းလင်းမှု", max: 25 },
      { criterion: "Warm call to action", criterionMy: "မှာယူရန် တိုက်တွန်းချက်", max: 25 },
    ],
  },
  {
    id: "task-12",
    trackId: "track-handmade-crafts",
    skillId: "skill-packaging-care",
    dayRange: "Lesson 2",
    title: "Thank-You & Product Care Card",
    titleMy: "ကျေးဇူးတင်လွှာနှင့် ထိန်းသိမ်းနည်းကတ် ရေးသားခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "A 4-line care card inside every parcel reduces complaints and turns first-time buyers into repeat supporters.",
    microLessonMy:
      "ပါဆယ်တိုင်းထဲတွင် ကျေးဇူးတင်စကားနှင့် ထိန်းသိမ်းနည်း ၄ ကြောင်းထည့်ပေးခြင်းဖြင့် ဖောက်သည်အမြဲတမ်းပြန်ဝယ်စေပါသည်။",
    guidedPrompt:
      "Write a short thank-you & wash-care card for a handmade natural-dye cotton bag.",
    guidedPromptMy:
      "သဘာဝဆေးဆိုး ချည်အိတ်အတွက် ကျေးဇူးတင်စကားနှင့် လျှော်ဖွပ်ထိန်းသိမ်းနည်းကတ် လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a concise thank-you & care card for buyers of a handwoven cotton tote: thank them for supporting women artisans, advise gentle cold hand-wash and shade dry, and invite feedback.",
    assessmentPromptMy:
      "အမျိုးသမီးလက်မှုပညာရှင်များကို အားပေးမှုအတွက် ကျေးဇူးတင်စကား၊ ရေအေးဖြင့်ညင်သာစွာလျှော်၍ အရိပ်တွင်လှန်းရန်နှင့် အကြံပြုချက်တောင်းခံစာ ရေးပါ။",
    sampleSubmission:
      "Thank you for supporting women artisans! Care Guide: Hand-wash gently in cold water with mild soap and dry in the shade to preserve the natural dye. Loved your tote? Message us anytime with feedback or photos!",
    rubricTemplate: [
      { criterion: "Warm thank-you message", criterionMy: "နွေးထွေးသော ကျေးဇူးတင်စကား", max: 25 },
      { criterion: "Clear wash & shade-dry care", criterionMy: "လျှော်ဖွပ်ထိန်းသိမ်းနည်း တိကျမှု", max: 35 },
      { criterion: "Repeat-buyer / feedback invite", criterionMy: "အကြံပြုချက် ဖိတ်ခေါ်မှု", max: 20 },
      { criterion: "Concise card-ready tone", criterionMy: "ကတ်တွင်ထည့်ရန် ကျစ်လျစ်မှု", max: 20 },
    ],
  },
  {
    id: "task-13",
    trackId: "track-handmade-crafts",
    skillId: "skill-custom-order-quote",
    dayRange: "Lesson 3",
    title: "Custom Order Quote & Lead Time",
    titleMy: "စိတ်ကြိုက်အော်ဒါ ဈေးနှုန်းနှင့် ပြုလုပ်ချိန်သတ်မှတ်ခြင်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Protect your craft time on custom requests: confirm exact color/size, state the fair MMK total, give a realistic lead time (with buffer days), and request 50% material confirmation before starting.",
    microLessonMy:
      "စိတ်ကြိုက်အော်ဒါလက်ခံရာတွင် အရောင်/အရွယ်အစား၊ ဈေးနှုန်းအတိအကျ၊ ပြုလုပ်ချိန်ရက်ပေါင်းနှင့် ကုန်ကြမ်းအတွက် ၅၀% ကြိုတင်အတည်ပြုချက်ကို ရှင်းလင်းစွာဖော်ပြပါ။",
    guidedPrompt:
      "A buyer wants 2 custom embroidered gift pouches in navy blue by next Friday. Draft a clear quote with lead time.",
    guidedPromptMy:
      "ဖောက်သည်တစ်ဦးက နောက်အပတ်သောကြာနေ့အမီ နက်ပြာရောင် ချည်ထိုးအိတ် ၂ အိတ် စိတ်ကြိုက်မှာလိုပါသည်။ ဈေးနှုန်းနှင့် အချိန်သတ်မှတ်စာ လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a polite custom order quote for 2 custom-name embroidered pouches (11,000 MMK each, total 22,000 MMK), 5-day crafting lead time, and 50% KBZPay material confirmation before stitching begins.",
    assessmentPromptMy:
      "အမည်ထိုး ချည်ထိုးအိတ် ၂ အိတ် (တစ်အိတ် ၁၁,၀၀၀ ကျပ်၊ စုစုပေါင်း ၂၂,၀၀၀ ကျပ်)၊ ပြုလုပ်ချိန် ၅ ရက်နှင့် မစတင်မီ ၅၀% KBZPay အတည်ပြုချက်ပါဝင်သော ဈေးနှုန်းပြန်ကြားစာရေးပါ။",
    sampleSubmission:
      "Thank you for your custom request! Two custom-name embroidered pouches are 11,000 MMK each (22,000 MMK total). Crafting takes 5 working days once confirmed. To begin stitching, we kindly ask for a 50% (11,000 MMK) KBZPay confirmation, with the balance on delivery. Please confirm the exact spelling of both names!",
    rubricTemplate: [
      { criterion: "Accurate unit & total MMK quote", criterionMy: "တစ်ခုချင်းနှင့် စုစုပေါင်းဈေးနှုန်း တိကျမှု", max: 30 },
      { criterion: "Clear 5-day lead time stated", criterionMy: "ပြုလုပ်ချိန် ၅ ရက် တိကျစွာဖော်ပြမှု", max: 25 },
      { criterion: "Polite 50% confirmation rule", criterionMy: "၅၀% ကြိုတင်အတည်ပြုချက် ယဉ်ကျေးစွာဖော်ပြမှု", max: 25 },
      { criterion: "Confirms custom name details", criterionMy: "စိတ်ကြိုက်အမည်စာလုံးပေါင်း အတည်ပြုမေးမြန်းမှု", max: 20 },
    ],
  },

  // ---- TRACK 5: CUSTOMER CARE & REPEAT BUYERS ----
  {
    id: "task-14",
    trackId: "track-customer-care",
    skillId: "skill-complaint-reply",
    dayRange: "Lesson 1",
    title: "Calm Complaint & Refund Reply",
    titleMy: "ဖောက်သည်မကျေနပ်ချက်ကို ယဉ်ကျေးစွာ ဖြေရှင်းခြင်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Use the HEARD method: (1) Sincere apology without excuses, (2) Acknowledge the exact issue, (3) Offer a clear fix (free replacement or refund), (4) Confirm timing politely.",
    microLessonMy:
      "ဖောက်သည်မကျေနပ်ချက်ကို ဖြေရှင်းရာတွင် (၁) ဆင်ခြေမပေးဘဲ တောင်းပန်ပါ၊ (၂) ဖြစ်ပွားမှုကို နားလည်ကြောင်းပြောပါ၊ (၃) အစားထိုးပို့ခြင်း သို့မဟုတ် ငွေပြန်အမ်းခြင်း ကမ်းလှမ်းပါ၊ (၄) အချိန်အတိအကျ ပြောပါ။",
    guidedPrompt:
      "A customer messages that 2 cupcakes arrived squished in transit. Ask NiNi how to respond calmly and protect the shop's reputation.",
    guidedPromptMy:
      "ပို့ဆောင်စဉ် ကပ်ကိတ် ၂ လုံး ပျက်စီးသွားကြောင်း ဖောက်သည်က စာပို့လာပါသည်။ ဆိုင်ဂုဏ်သိက္ခာမထိခိုက်အောင် ဘယ်လိုပြန်ဖြေမလဲ NiNi ကိုမေးပါ။",
    assessmentPrompt:
      "Reply calmly to a customer whose 12,000 MMK cupcake box arrived with 2 damaged pieces: apologize sincerely, offer either a free replacement box tomorrow afternoon or a 4,000 MMK KBZPay refund, and ask which they prefer.",
    assessmentPromptMy:
      "၁၂,၀၀၀ ကျပ်တန် ကပ်ကိတ်ဘူးတွင် ၂ လုံးပျက်စီးသွားသော ဖောက်သည်အား တောင်းပန်၍ မနက်ဖြန်နေ့လယ် အခမဲ့အသစ်လဲပေးခြင်း သို့မဟုတ် ၄,၀၀၀ ကျပ် KBZPay ပြန်အမ်းခြင်း နှစ်သက်ရာရွေးရန် ပြန်ဖြေပါ။",
    sampleSubmission:
      "We are truly sorry that 2 cupcakes in your 12,000 MMK box arrived damaged—that is not the quality we want for you. We would love to make this right with either a free replacement box tomorrow afternoon (2–5 PM) or a 4,000 MMK KBZPay refund today. Please let us know which option you prefer!",
    rubricTemplate: [
      { criterion: "Sincere, calm apology", criterionMy: "စိတ်ရင်းဖြင့် ယဉ်ကျေးစွာတောင်းပန်မှု", max: 25 },
      { criterion: "Clear replacement & refund options", criterionMy: "အစားထိုးပေးခြင်းနှင့် ငွေပြန်အမ်းခြင်း ရှင်းလင်းမှု", max: 30 },
      { criterion: "Exact MMK & timing details", criterionMy: "ငွေပမာဏနှင့် အချိန်တိကျမှု", max: 25 },
      { criterion: "Polite question to confirm choice", criterionMy: "ဖောက်သည်ရွေးချယ်မှုကို မေးမြန်းခြင်း", max: 20 },
    ],
  },
  {
    id: "task-15",
    trackId: "track-customer-care",
    skillId: "skill-followup-message",
    dayRange: "Lesson 2",
    title: "Post-Delivery Follow-Up & Review",
    titleMy: "ပို့ဆောင်ပြီးနောက် ဖောက်သည်မေးမြန်းစာနှင့် အကြံပြုချက်",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "A warm 2-line check-in 24 hours after delivery builds trust without feeling pushy: ask if everything arrived well, invite honest feedback, and mention a small thank-you perk for next time.",
    microLessonMy:
      "ပစ္စည်းပို့ပြီး ၂၄ နာရီအကြာတွင် အဆင်ပြေမပြေ မေးမြန်းခြင်း၊ အကြံပြုချက်တောင်းခြင်းနှင့် နောက်တစ်ကြိမ်အတွက် ကျေးဇူးတင်လက်ဆောင်လေး အသိပေးခြင်းဖြင့် ဖောက်သည်အမြဲတမ်းဖြစ်စေပါသည်။",
    guidedPrompt:
      "Draft a short, friendly Messenger follow-up sent 1 day after delivering a handmade tote bag.",
    guidedPromptMy:
      "လက်ရက်အိတ် ပို့ဆောင်ပြီး ၁ ရက်အကြာတွင် Messenger မှပို့မည့် နွေးထွေးသော မေးမြန်းစာတို လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a short follow-up message to Ma Hnin 1 day after she received her ceramic mug: check that it arrived safely, invite a quick review or photo, and offer 10% off her next order.",
    assessmentPromptMy:
      "ကြွေခွက်လက်ခံရရှိပြီး ၁ ရက်အကြာ မနှင်းထံသို့ ပစ္စည်းအကောင်းအတိုင်းရောက်မရောက်မေးရန်၊ Review သို့မဟုတ် ဓာတ်ပုံတောင်းရန်နှင့် နောက်အော်ဒါ ၁၀% လျှော့ဈေးပေးမည့်စာတို ရေးပါ။",
    sampleSubmission:
      "Mingalabar Ma Hnin! Checking in to make sure your ceramic mug arrived safely and you are loving it. If you have a moment, we would be so grateful for a quick review or photo—and please enjoy 10% off your next order as our thank-you!",
    rubricTemplate: [
      { criterion: "Warm, personal check-in", criterionMy: "နွေးထွေးရင်းနှီးသော မေးမြန်းမှု", max: 25 },
      { criterion: "Confirms safe arrival", criterionMy: "ပစ္စည်းအဆင်ပြေစွာရောက်ရှိမှု စစ်ဆေးခြင်း", max: 25 },
      { criterion: "Polite review/photo invite", criterionMy: "အကြံပြုချက်/ဓာတ်ပုံ ယဉ်ကျေးစွာတောင်းခံမှု", max: 25 },
      { criterion: "Clear 10% repeat-buyer perk", criterionMy: "၁၀% လျှော့ဈေး ရှင်းလင်းစွာဖော်ပြမှု", max: 25 },
    ],
  },
  {
    id: "task-16",
    trackId: "track-customer-care",
    skillId: "skill-delivery-coordination",
    dayRange: "Lesson 3",
    title: "Delivery Rider Handoff Brief",
    titleMy: "ပို့ဆောင်ရေး Rider လွှဲပြောင်းစာရင်း ပြုစုခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Prevent mixed-up parcels by giving riders one scannable message per stop: Stop #, Customer Name & Phone, Township/Landmark, Parcel Count, and Exact COD to Collect (or Paid).",
    microLessonMy:
      "ပါဆယ်မမှားစေရန် Rider အတွက် အမှတ်စဉ်၊ အမည်နှင့်ဖုန်း၊ မြို့နယ်/မှတ်တိုင်၊ အထုပ်အရေအတွက်နှင့် ကောက်ခံရမည့် COD ငွေပမာဏ (သို့မဟုတ် ငွေရှင်းပြီး) ကို ရှင်းလင်းစွာရေးပေးပါ။",
    guidedPrompt:
      "Format 2 Yangon afternoon drops into a clean rider handoff list with exact COD amounts.",
    guidedPromptMy:
      "ရန်ကုန် နေ့လယ်ပိုင်း ပို့ဆောင်ရမည့် အော်ဒါ ၂ ခုကို Rider ဖတ်ရလွယ်အောင် COD ပမာဏအတိအကျဖြင့် စီစဉ်လေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Create a rider handoff brief for 2 parcels: (1) Daw Mya, 09-44112233, Bahan near Sayar San Rd, 1 cake box (Fragile), Paid; (2) Ko Zaw, 09-79887766, Hlaing near MICT Park, 2 cookie boxes, Collect 12,000 MMK COD (includes 2,000 MMK delivery).",
    assessmentPromptMy:
      "Rider အတွက် ပို့ဆောင်စာရင်းရေးပါ — (၁) ဒေါ်မြ 09-44112233 ဗဟန်း ဆရာစံလမ်းအနီး ကိတ် ၁ ဘူး (ဂရုတစိုက်ကိုင်ရန်) ငွေရှင်းပြီး၊ (၂) ကိုဇော် 09-79887766 လှိုင် MICT Park အနီး ကွတ်ကီး ၂ ဘူး COD ၁၂,၀၀၀ ကျပ် (ပို့ခ ၂,၀၀၀ အပါအဝင်)။",
    sampleSubmission:
      "Rider Handoff (2 Stops):\n1) Daw Mya | 09-44112233 | Bahan (near Sayar San Rd) | 1 Cake Box (FRAGILE - keep flat) | PAID (0 MMK to collect)\n2) Ko Zaw | 09-79887766 | Hlaing (near MICT Park) | 2 Cookie Boxes | Collect 12,000 MMK COD (incl. 2,000 MMK delivery)\nTotal COD to return: 12,000 MMK.",
    rubricTemplate: [
      { criterion: "Accurate contacts & landmarks", criterionMy: "ဖုန်းနံပါတ်နှင့် လိပ်စာတိကျမှု", max: 25 },
      { criterion: "Fragile handling note included", criterionMy: "ဂရုတစိုက်ကိုင်ရန် မှတ်ချက်ပါဝင်မှု", max: 25 },
      { criterion: "Exact Paid vs. COD amounts", criterionMy: "ငွေရှင်းပြီးနှင့် COD ပမာဏ တိကျမှု", max: 30 },
      { criterion: "Easy-to-scan rider format", criterionMy: "Rider ဖတ်ရလွယ်ကူသော ပုံစံ", max: 20 },
    ],
  },

  // ---- TRACK 6: REMOTE ADMIN & SPREADSHEET ASSISTANT ----
  {
    id: "task-17",
    trackId: "track-digital-office",
    skillId: "skill-invoice-receipt",
    dayRange: "Lesson 1",
    title: "Clean Digital Receipt & Invoice",
    titleMy: "ဒစ်ဂျစ်တယ် ငွေလက်ခံဖြတ်ပိုင်း ပြုစုခြင်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "A trustworthy digital receipt needs 5 elements: Receipt/Order ID, Date & Customer Name, Itemized lines (Qty × Price), Delivery Fee + Grand Total, and Payment Status (Paid via KBZPay / COD).",
    microLessonMy:
      "ယုံကြည်စိတ်ချရသော ငွေလက်ခံဖြတ်ပိုင်းတွင် အော်ဒါနံပါတ်၊ ရက်စွဲနှင့်အမည်၊ ပစ္စည်းတစ်မျိုးချင်းစီဈေးနှုန်း၊ ပို့ခနှင့်စုစုပေါင်း၊ ငွေပေးချေမှုအခြေအနေ ၅ ချက်ပါဝင်ရမည်။",
    guidedPrompt:
      "Draft a clean text receipt for a customer who paid via KBZPay for 2 skincare items plus delivery.",
    guidedPromptMy:
      "KBZPay ဖြင့် ငွေရှင်းပြီးသော ဖောက်သည်အတွက် ရှင်းလင်းသော ငွေလက်ခံဖြတ်ပိုင်းတစ်စောင် လေ့ကျင့်ပြုစုပါ။",
    assessmentPrompt:
      "Write a clean digital receipt for Order #YN-204 (Dec 18) for Ma Aye: 2 × Natural Soap (4,500 MMK each), 1 × Lip Balm (3,000 MMK), Yangon Delivery (2,000 MMK). Status: Paid via KBZPay.",
    assessmentPromptMy:
      "အော်ဒါ #YN-204 (Dec 18) မအေးအတွက် ငွေလက်ခံဖြတ်ပိုင်းပြုစုပါ — သဘာဝဆပ်ပြာ ၂ ခု (တစ်ခု ၄,၅၀၀)၊ နှုတ်ခမ်းဆိုးဆေး ၁ ခု (၃,၀၀၀)၊ ရန်ကုန်ပို့ခ (၂,၀၀၀)၊ KBZPay ဖြင့် ငွေရှင်းပြီး။",
    sampleSubmission:
      "Receipt #YN-204 | Date: Dec 18 | Customer: Ma Aye\n• Natural Soap x2 @ 4,500 = 9,000 MMK\n• Lip Balm x1 @ 3,000 = 3,000 MMK\n• Yangon Delivery = 2,000 MMK\nGrand Total: 14,000 MMK | Status: PAID via KBZPay. Thank you for shopping with us!",
    rubricTemplate: [
      { criterion: "Order ID, date & customer", criterionMy: "အော်ဒါနံပါတ်၊ ရက်စွဲနှင့် အမည်ပါဝင်မှု", max: 20 },
      { criterion: "Accurate itemized math", criterionMy: "တစ်ခုချင်းစီ တွက်ချက်မှုမှန်ကန်ခြင်း", max: 30 },
      { criterion: "Correct 14,000 MMK grand total", criterionMy: "စုစုပေါင်း ၁၄,၀၀၀ ကျပ် မှန်ကန်မှု", max: 30 },
      { criterion: "Payment status clearly marked", criterionMy: "ငွေပေးချေမှုအခြေအနေ ရှင်းလင်းမှု", max: 20 },
    ],
  },
  {
    id: "task-18",
    trackId: "track-digital-office",
    skillId: "skill-inventory-tracker",
    dayRange: "Lesson 2",
    title: "Simple Stock & Low-Stock Alert",
    titleMy: "ကုန်ပစ္စည်းလက်ကျန်နှင့် ပြန်မှာရန်သတိပေးချက်",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Subtract daily sales from opening stock each evening, and flag any item at or below its reorder threshold (e.g., 5 units) so the shop never disappoints a buyer.",
    microLessonMy:
      "ညနေတိုင်း မူလလက်ကျန်မှ ရောင်းရအရေအတွက်ကို နုတ်၍ သတ်မှတ်အနည်းဆုံးပမာဏ (ဥပမာ ၅ ခု) အောက်ရောက်နေသော ပစ္စည်းများကို ချက်ချင်းသတိပေးမှတ်သားပါ။",
    guidedPrompt:
      "Update remaining stock for 3 shop SKUs after today's orders and highlight which item needs restocking.",
    guidedPromptMy:
      "ယနေ့ရောင်းရပြီးနောက် ကုန်ပစ္စည်း ၃ မျိုး၏ လက်ကျန်ကိုတွက်၍ မည်သည့်ပစ္စည်း ပြန်ဖြည့်ရမည်ကို ဖော်ပြလေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Update end-of-day stock (flag LOW STOCK if ≤ 5 units): (1) Cotton Tote: started 12, sold 4; (2) Ceramic Mug: started 8, sold 5; (3) Beeswax Candle: started 10, sold 2. List closing stock and restock alert.",
    assessmentPromptMy:
      "ညနေပိုင်းလက်ကျန်စာရင်းတွက်ပါ (၅ ခုနှင့်အောက်ဆိုလျှင် LOW STOCK သတိပေးပါ) — (၁) ချည်အိတ်: ၁၂ ခုမှ ၄ ခုရောင်း၊ (၂) ကြွေခွက်: ၈ ခုမှ ၅ ခုရောင်း၊ (၃) ဖယောင်းတိုင်: ၁၀ ခုမှ ၂ ခုရောင်း။",
    sampleSubmission:
      "End-of-Day Stock Update:\n• Cotton Tote: 8 left (OK)\n• Ceramic Mug: 3 left — LOW STOCK ALERT (reorder needed)\n• Beeswax Candle: 8 left (OK)\nAction: Please restock Ceramic Mugs before weekend orders open.",
    rubricTemplate: [
      { criterion: "Accurate closing counts (8, 3, 8)", criterionMy: "လက်ကျန်အရေအတွက် (၈၊ ၃၊ ၈) မှန်ကန်မှု", max: 35 },
      { criterion: "Flags Ceramic Mug as low stock", criterionMy: "ကြွေခွက် လက်ကျန်နည်းကြောင်း သတိပေးမှု", max: 30 },
      { criterion: "Clear restock recommendation", criterionMy: "ပြန်ဖြည့်ရန် အကြံပြုချက်ပါဝင်မှု", max: 20 },
      { criterion: "Clean scannable summary", criterionMy: "ဖတ်ရလွယ်ကူသော စာရင်းပုံစံ", max: 15 },
    ],
  },
  {
    id: "task-19",
    trackId: "track-digital-office",
    skillId: "skill-meeting-notes",
    dayRange: "Lesson 3",
    title: "Short Action Notes from Voice/Chat",
    titleMy: "အသံဖိုင်/စာတိုမှ လုပ်ငန်းအချက်အလက် ထုတ်ယူခြင်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Busy SME owners often send long voice notes. Turn them into 3 crisp bullets: [Action] + [Owner] + [Deadline] so nothing slips through the cracks.",
    microLessonMy:
      "ဆိုင်ရှင်များပို့သော အသံဖိုင်/စာရှည်များကို [လုပ်ဆောင်ရန်] + [တာဝန်ခံ] + [နောက်ဆုံးအချိန်] ဟူ၍ အချက်တို ၃ ချက်အဖြစ် ရှင်းလင်းစွာ ပြန်လည်စုစည်းပါ။",
    guidedPrompt:
      "Turn a busy shop owner's morning chat update into 3 clear action items with deadlines.",
    guidedPromptMy:
      "ဆိုင်ရှင်၏ မနက်ခင်းမှာကြားချက်စာရှည်ကို နောက်ဆုံးအချိန်ပါဝင်သော လုပ်ဆောင်ရန်အချက် ၃ ချက်အဖြစ် ပြောင်းလဲလေ့ကျင့်ပါ။",
    assessmentPrompt:
      "Convert this owner message into 3 crisp action items with deadlines: 'Hi, please post the weekend brownie promo by 4 PM today, call the packaging supplier tomorrow morning for 100 boxes, and send me Friday's cashbook summary by 8 PM.'",
    assessmentPromptMy:
      "'ဒီနေ့ ညနေ ၄ နာရီမတိုင်ခင် ဘရောင်းနီပရိုမိုးရှင်းပို့စ်တင်ပေးပါ၊ မနက်ဖြန်မနက် ဘူး ၁၀၀ အတွက် ဆိုင်ကိုဖုန်းဆက်မှာပေးပါ၊ ည ၈ နာရီ သောကြာငွေစာရင်းပေါင်းချုပ်ပို့ပေးပါ' ကို အချက် ၃ ချက်ဖြင့် မှတ်စုပြုစုပါ။",
    sampleSubmission:
      "Action Notes:\n1. Publish weekend brownie promo post — Deadline: Today 4:00 PM\n2. Send Friday cashbook summary to owner — Deadline: Today 8:00 PM\n3. Call packaging supplier to order 100 boxes — Deadline: Tomorrow morning",
    rubricTemplate: [
      { criterion: "Captures all 3 tasks accurately", criterionMy: "လုပ်ငန်း ၃ ခုလုံး ပြည့်စုံမှန်ကန်မှု", max: 35 },
      { criterion: "Exact deadlines included", criterionMy: "နောက်ဆုံးအချိန်များ တိကျမှု", max: 30 },
      { criterion: "Logical priority / time order", criterionMy: "အချိန်အစီအစဉ် စနစ်ကျမှု", max: 15 },
      { criterion: "Concise bullet formatting", criterionMy: "ကျစ်လျစ်ရှင်းလင်းသော မှတ်စုပုံစံ", max: 20 },
    ],
  },

  // ---- TRACK 7: SHORT-FORM VIDEO & LIVE-SELL PREP ----
  {
    id: "task-20",
    trackId: "track-short-video",
    skillId: "skill-video-hook",
    dayRange: "Lesson 1",
    title: "15-Second Product Reel Script",
    titleMy: "၁၅ စက္ကန့် ကုန်ပစ္စည်းဗီဒီယိုတို ဇာတ်ညွှန်း",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Structure every 15-second phone video in 3 beats: 0–3s Hook (visual close-up + question), 4–11s Show Benefit & Price, 12–15s Clear CTA ('Comment BOX to order').",
    microLessonMy:
      "၁၅ စက္ကန့်ဗီဒီယိုတိုင်းကို ၃ ပိုင်းခွဲပါ — ၀–၃ စက္ကန့် ဆွဲဆောင်မှုအစ၊ ၄–၁၁ စက္ကန့် အားသာချက်နှင့်ဈေးနှုန်း၊ ၁၂–၁၅ စက္ကန့် မှာယူရန်တိုက်တွန်းချက်။",
    guidedPrompt:
      "Script a 15-second TikTok/Facebook Reel showing a handmade beeswax candle being lit.",
    guidedPromptMy:
      "လက်လုပ်ပျားဖယောင်းတိုင်လေး မီးညှိပြသည့် ၁၅ စက္ကန့် ဗီဒီယိုတိုဇာတ်ညွှန်းတစ်ပုဒ် လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a 3-beat 15-second Reel script for a natural beeswax daisy candle set (17,000 MMK, smokeless burn, great gift): include [0–3s Hook], [4–11s Value + Price], and [12–15s CTA].",
    assessmentPromptMy:
      "သဘာဝပျားဖယောင်း ဒေစီဖယောင်းတိုင်အစုံ (၁၇,၀၀၀ ကျပ်၊ မီးခိုးမထွက်၊ လက်ဆောင်ပေးရန်ကောင်း) အတွက် [၀–၃ စက္ကန့် Hook]၊ [၄–၁၁ စက္ကန့် အားသာချက်နှင့်ဈေး]၊ [၁၂–၁၅ စက္ကန့် CTA] ပါ ဇာတ်ညွှန်းရေးပါ။",
    sampleSubmission:
      "[0–3s Hook] Close-up lighting the daisy candle: 'Looking for a calming gift under 20,000 MMK?'\n[4–11s Value + Price] Show the full gift box: 'Hand-poured with pure Myanmar beeswax for a clean, smokeless glow—just 17,000 MMK per set.'\n[12–15s CTA] 'Comment DAISY or DM us today to reserve yours for weekend delivery!'",
    rubricTemplate: [
      { criterion: "Attention-grabbing 0–3s hook", criterionMy: "၀–၃ စက္ကန့် ဆွဲဆောင်မှုရှိသောအစ", max: 25 },
      { criterion: "Product benefit & 17,000 MMK price", criterionMy: "အားသာချက်နှင့် ၁၇,၀၀၀ ကျပ်ဈေးနှုန်းပါဝင်မှု", max: 30 },
      { criterion: "Clear 12–15s ordering CTA", criterionMy: "မှာယူရန် ရှင်းလင်းသောတိုက်တွန်းချက်", max: 25 },
      { criterion: "Timed 3-beat reel structure", criterionMy: "အချိန်ပိုင်း ၃ ပိုင်း စနစ်ကျမှု", max: 20 },
    ],
  },
  {
    id: "task-21",
    trackId: "track-short-video",
    skillId: "skill-live-checklist",
    dayRange: "Lesson 2",
    title: "30-Minute Live-Sell Prep Sheet",
    titleMy: "Live ရောင်းချမှု ကြိုတင်ပြင်ဆင်စာရင်း",
    durationMinutes: 15,
    level: "Practical",
    microLesson:
      "Great live-sells feel relaxed because everything is written down beforehand: 3 numbered item codes (e.g., A1, A2, A3), exact MMK prices, stock limits, and 1 pinned ordering rule.",
    microLessonMy:
      "Live မလွှင့်မီ ပစ္စည်းကုဒ်နံပါတ် ၃ ခု (ဥပမာ A1, A2, A3)၊ ဈေးနှုန်းအတိအကျ၊ လက်ကျန်အရေအတွက်နှင့် Pinned Comment မှာယူနည်း ၁ ကြောင်း ကြိုတင်ပြင်ဆင်ထားပါ။",
    guidedPrompt:
      "Prepare a quick 3-item live-sell sheet with short comment codes so buyers can order effortlessly.",
    guidedPromptMy:
      "ဖောက်သည်များ Comment တွင် အလွယ်တကူမှာယူနိုင်ရန် ပစ္စည်း ၃ မျိုးအတွက် Live ကုဒ်နံပါတ်စာရင်း လေ့ကျင့်ပြင်ဆင်ပါ။",
    assessmentPrompt:
      "Write a compact Live-Sell Prep Sheet for 3 items: A1 Cotton Tote (18,500 MMK, 5 left), A2 Embroidered Pouch (11,000 MMK, 8 left), A3 Gift Bundle (27,000 MMK, 3 left) + 1 pinned comment rule explaining how to comment a code + phone last 4 digits.",
    assessmentPromptMy:
      "Live ပြင်ဆင်စာရင်းရေးပါ — A1 ချည်အိတ် (၁၈,၅၀၀ ကျပ်၊ ၅ ခုကျန်)၊ A2 ချည်ထိုးအိတ် (၁၁,၀၀၀ ကျပ်၊ ၈ ခုကျန်)၊ A3 လက်ဆောင်အတွဲ (၂၇,၀၀၀ ကျပ်၊ ၃ ခုကျန်) နှင့် ကုဒ်နံပါတ် + ဖုန်းနောက်ဆုံး ၄ လုံး Comment ရေးရန် Pinned Rule ၁ ကြောင်း။",
    sampleSubmission:
      "Live-Sell Prep Sheet:\n• Code A1: Handwoven Cotton Tote — 18,500 MMK (5 available)\n• Code A2: Embroidered Pouch — 11,000 MMK (8 available)\n• Code A3: Tote + Pouch Gift Bundle — 27,000 MMK (3 available)\nPinned Comment Rule: To reserve, comment your Code + last 4 digits of your phone (e.g. 'A1 4821'). We will confirm via Messenger right after the live—no upfront fees!",
    rubricTemplate: [
      { criterion: "All 3 codes, prices & stock accurate", criterionMy: "ကုဒ် ၃ ခု၊ ဈေးနှုန်းနှင့် လက်ကျန်တိကျမှု", max: 35 },
      { criterion: "Clear pinned comment ordering rule", criterionMy: "Pinned Comment မှာယူနည်း ရှင်းလင်းမှု", max: 30 },
      { criterion: "Example comment format shown", criterionMy: "နမူနာ Comment ပုံစံ ဖော်ပြမှု", max: 15 },
      { criterion: "Tidy host-ready layout", criterionMy: "Live လွှင့်သူဖတ်ရလွယ်ကူသော ပုံစံ", max: 20 },
    ],
  },
  {
    id: "task-22",
    trackId: "track-short-video",
    skillId: "skill-bundle-offer",
    dayRange: "Lesson 3",
    title: "Seasonal Bundle & Promo Post",
    titleMy: "ရာသီအလိုက် အတွဲလိုက် ပရိုမိုးရှင်းပို့စ်",
    durationMinutes: 15,
    level: "Beginner",
    microLesson:
      "Instead of deep single-item discounts that eat profit, bundle 2 complementary items with a modest 10–15% saving, show the exact MMK saved, and add a clear end date.",
    microLessonMy:
      "တစ်ခုချင်းဈေးအများကြီးလျှော့မည့်အစား တွဲဖက်ပစ္စည်း ၂ မျိုးကို ၁၀–၁၅% သက်သာစွာတွဲရောင်းပြီး သက်သာငွေပမာဏနှင့် ပရိုမိုးရှင်းပိတ်ရက်ကို ရှင်းလင်းစွာဖော်ပြပါ။",
    guidedPrompt:
      "Create a weekend tea-time bundle combining a cupcake box and cookie box with a clear MMK saving.",
    guidedPromptMy:
      "ကပ်ကိတ်ဘူးနှင့် ကွတ်ကီးဘူး တွဲဖက်ထားသော စနေ-တနင်္ဂနွေ အတွဲလိုက်ပရိုမိုးရှင်းပို့စ် လေ့ကျင့်ရေးပါ။",
    assessmentPrompt:
      "Write a short weekend promo post bundling 1 Vanilla Cupcake Box (12,000 MMK) + 1 Chocolate Cookie Box (5,000 MMK) for 15,000 MMK (save 2,000 MMK), valid until Sunday 5 PM, with Messenger pre-order CTA.",
    assessmentPromptMy:
      "ဗနီလာကပ်ကိတ်ဘူး (၁၂,၀၀၀) + ချောကလက်ကွတ်ကီးဘူး (၅,၀၀၀) ကို အတွဲလိုက် ၁၅,၀၀၀ ကျပ် (၂,၀၀၀ ကျပ်သက်သာ)၊ တနင်္ဂနွေ ညနေ ၅ နာရီအထိသာ ရနိုင်မည့် ပရိုမိုးရှင်းပို့စ်ရေးပါ။",
    sampleSubmission:
      "Weekend Tea-Time Bundle! Pair our 6-pc Vanilla Cupcake Box (12,000 MMK) + Chocolate Cookie Box (5,000 MMK) for just 15,000 MMK—save 2,000 MMK! Limited to orders confirmed by Sunday 5:00 PM. Message us 'BUNDLE' on Messenger to reserve yours!",
    rubricTemplate: [
      { criterion: "Both items & regular prices clear", criterionMy: "ပစ္စည်း ၂ မျိုးနှင့် မူရင်းဈေး ရှင်းလင်းမှု", max: 25 },
      { criterion: "15,000 MMK price & 2,000 MMK saving", criterionMy: "၁၅,၀၀၀ ကျပ်နှင့် ၂,၀၀၀ သက်သာမှု ဖော်ပြခြင်း", max: 30 },
      { criterion: "Sunday 5 PM deadline stated", criterionMy: "တနင်္ဂနွေ ညနေ ၅ နာရီ ပိတ်ချိန်ဖော်ပြမှု", max: 25 },
      { criterion: "Clear Messenger pre-order CTA", criterionMy: "Messenger မှမှာယူရန် တိုက်တွန်းချက်", max: 20 },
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
    evidenceLabel: "AI-assessed practice evidence (not an accredited certificate)",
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
    evidenceLabel: "AI-assessed practice evidence (not an accredited certificate)",
    assessedAt: "2026-12-16",
    source: "demo_fallback",
  },
];

export const INITIAL_JOBS: JobListing[] = [
  {
    id: "job-01",
    title: "Part-Time Online Shop & Facebook Page Assistant",
    titleMy: "အချိန်ပိုင်း အွန်လိုင်းရှော့ပ်နှင့် Facebook Page အကူ",
    employer: "Shwe Padauk Handmade Bakery",
    employerType: "women_owned_sme",
    verificationLabel: "Verified Women-Owned SME",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 2 hrs/day (flexible blocks)",
    workType: "remote",
    deviceRequired: "smartphone",
    statedPay: "150,000 MMK / month (~2 hrs/day)",
    duties:
      "Reply to Facebook Messenger cake inquiries, write 3 weekly product captions, and log daily Yangon orders.",
    requiredSkillIds: [
      "skill-customer-reply",
      "skill-product-caption",
      "skill-order-recording",
      "skill-sheet-basics",
    ],
    isSampleListing: false,
  },
  {
    id: "job-02",
    title: "Weekend Product Caption & Reply Helper",
    titleMy: "စနေ-တနင်္ဂနွေ Caption နှင့် မက်ဆေ့ချ်အကူ",
    employer: "Thiri Handmade Crafts",
    employerType: "women_owned_sme",
    verificationLabel: "Verified Women-Owned SME",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 1 hr/day (Fri–Sun)",
    workType: "part_time",
    deviceRequired: "smartphone",
    statedPay: "12,000 MMK / shift",
    duties:
      "Draft short Burmese/English captions for woven bags and answer weekend price and shipping questions.",
    requiredSkillIds: ["skill-customer-reply", "skill-product-caption"],
    isSampleListing: false,
  },
  {
    id: "job-03",
    title: "Remote Order Sheet & Inbox Coordinator",
    titleMy: "အွန်လိုင်းအော်ဒါစာရင်းနှင့် Inbox စီမံခန့်ခွဲသူ",
    employer: "Mya Studio & Pantry",
    employerType: "verified_sme",
    verificationLabel: "Verified Local SME",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 90 mins/day",
    workType: "remote",
    deviceRequired: "smartphone",
    statedPay: "120,000 MMK / month",
    duties:
      "Record incoming pre-orders from Messenger and send a clean end-of-day sales summary.",
    requiredSkillIds: ["skill-order-recording", "skill-sheet-basics"],
    isSampleListing: false,
  },
  {
    id: "job-04",
    title: "Customer Care & Delivery Coordinator",
    titleMy: "ဖောက်သည်ဝန်ဆောင်မှုနှင့် ပို့ဆောင်ရေး စီမံခန့်ခွဲသူ",
    employer: "Dawn Botanicals Yangon",
    employerType: "women_owned_sme",
    verificationLabel: "Verified Women-Owned SME",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 2 hrs/day (Mon–Sat)",
    workType: "remote",
    deviceRequired: "smartphone",
    statedPay: "160,000 MMK / month",
    duties:
      "Prepare daily rider handoff briefs for Yangon deliveries, send warm post-delivery check-ins, and resolve customer parcel questions calmly.",
    requiredSkillIds: [
      "skill-customer-reply",
      "skill-complaint-reply",
      "skill-followup-message",
      "skill-delivery-coordination",
    ],
    isSampleListing: false,
  },
  {
    id: "job-05",
    title: "Short-Form Reel & Live-Sell Assistant",
    titleMy: "ဗီဒီယိုတိုနှင့် Live ရောင်းချမှု အကူ",
    employer: "May Weaves Studio",
    employerType: "women_owned_sme",
    verificationLabel: "Verified Women-Owned SME",
    screeningStatus: "screening_passed",
    screeningLabel: "Screening Passed — No Flagged Issue Detected",
    schedule: "Remote • 3 evenings/week",
    workType: "part_time",
    deviceRequired: "smartphone",
    statedPay: "18,000 MMK / live session",
    duties:
      "Draft 15-second product reel scripts, organize item codes before live-sell sessions, and write weekend bundle promo posts.",
    requiredSkillIds: [
      "skill-product-caption",
      "skill-video-hook",
      "skill-live-checklist",
      "skill-bundle-offer",
    ],
    isSampleListing: false,
  },
];

export const LATEST_CREATIONS: CommunityCreation[] = [
  {
    id: "c-adv-1",
    title: "Advice needed: Handling last-minute COD cancellations?",
    titleMy: "အကြံဉာဏ်တောင်းချင်ပါတယ် — COD အော်ဒါ ရုတ်တရက်ဖျက်ရင် ဘယ်လိုကိုင်တွယ်ကြလဲ?",
    creator: "Khin Lay • Hlaing, Yangon",
    creatorMy: "ခင်လေး • လှိုင်၊ ရန်ကုန်",
    price: "Seeking Advice",
    priceMy: "အကြံဉာဏ်တောင်း",
    tag: "Advice",
    caption:
      "I just started taking home-baked snack pre-orders on Facebook. Yesterday a customer cancelled 2 hours before delivery. How do experienced sellers politely ask for a small confirmation or handle this without losing trust?",
    captionMy:
      "အိမ်လုပ်မုန့်လေးတွေ Facebook မှာ ကြိုတင်အော်ဒါစလက်ခံနေပါတယ်။ မနေ့က ပို့ခါနီး ၂ နာရီအလိုမှ အော်ဒါဖျက်သွားလို့ အခက်အခဲဖြစ်သွားတယ်။ အတွေ့အကြုံရှိတဲ့ အစ်မတွေ ဖောက်သည်စိတ်မခုအောင် ဘယ်လိုစည်းကမ်းလေးထားကြသလဲ အကြံပေးပါဦးရှင့်။",
    emoji: "💬",
    createdAt: "1h ago",
    createdAtMy: "လွန်ခဲ့သော ၁ နာရီ",
    reactions: { heart: 18, bloom: 11, spark: 9 },
    comments: [
      {
        id: "cm-adv-1",
        author: "Thiri Bakes • Yangon",
        authorMy: "သီရိ မုန့်ဆိုင် • ရန်ကုန်",
        text: "I send a polite reminder message the evening before ('Confirming your order for tomorrow 2–5 PM!') and ask for 50% KBZPay deposit only for orders above 20,000 MMK.",
        textMy: "မပို့ခင် တစ်ညအလိုမှာ ယဉ်ကျေးစွာ အော်ဒါပြန်အတည်ပြုစာပို့ပါတယ်။ ၂၀,၀၀၀ ကျပ်အထက် အော်ဒါတွေကိုပဲ ၅၀% ကြိုတင်ငွေလွှဲခိုင်းတာ အဆင်အပြေဆုံးပါပဲရှင့်။",
        createdAt: "35m ago",
        createdAtMy: "လွန်ခဲ့သော ၃၅ မိနစ်",
      },
      {
        id: "cm-adv-2",
        author: "May Weaves • Mandalay",
        authorMy: "မေ လက်ရက် • မန္တလေး",
        text: "Writing your clear pre-order cutoff time in the caption really helps! YAUNG NI's Pre-Order Policy lesson has a great template.",
        textMy: "Caption ထဲမှာ အော်ဒါပိတ်ချိန်နဲ့ ဖျက်သိမ်းချိန်ကို ကြိုရေးထားရင် အများကြီးသက်သာပါတယ်။ ရောင်နီရဲ့ Pre-Order သင်ခန်းစာထဲက နမူနာလေး အရမ်းကောင်းတယ်။",
        createdAt: "18m ago",
        createdAtMy: "လွန်ခဲ့သော ၁၈ မိနစ်",
      },
    ],
  },
  {
    id: "c-rec-1",
    title: "Recommendation: Affordable kraft cake boxes & free photo app",
    titleMy: "Recommend ပေးချင်ပါတယ် — ဈေးသက်သာတဲ့ မုန့်ဘူးဆိုင်နဲ့ ဖုန်းဓာတ်ပုံပြင် App",
    creator: "Ei Mon • Sanchaung, Yangon",
    creatorMy: "အိမွန် • စမ်းချောင်း၊ ရန်ကုန်",
    price: "Recommendation",
    priceMy: "အကြံပြုချက်",
    tag: "Recommend",
    caption:
      "For sisters starting a home bakery or craft shop: kraft window boxes from Bogyoke/Theingyi packaging stalls cost ~320 MMK each in packs of 50, and Snapseed (free, no watermark) makes morning window-light photos look studio-clean!",
    captionMy:
      "အိမ်တွင်းမုန့်ဆိုင်နဲ့ လက်မှုဆိုင်စဖွင့်မယ့် ညီမလေးတွေအတွက် Recommend ပေးချင်ပါတယ်။ သိမ်ကြီးဈေးထုပ်ပိုးပစ္စည်းဆိုင်တွေမှာ Kraft မုန့်ဘူး ၅၀ ပါတစ်ထုပ်ဝယ်ရင် တစ်ဘူး ၃၂၀ ကျပ်လောက်ပဲကျပါတယ်။ ဓာတ်ပုံအတွက် Snapseed (အခမဲ့) သုံးပြီး မနက်ခင်းနေရောင်နဲ့ရိုက်ရင် အရမ်းလှပါတယ်ရှင့်။",
    emoji: "🌟",
    createdAt: "3h ago",
    createdAtMy: "လွန်ခဲ့သော ၃ နာရီ",
    reactions: { heart: 27, bloom: 16, spark: 14 },
    comments: [
      {
        id: "cm-rec-1",
        author: "Clay by Hnin • Yangon",
        authorMy: "နှင်း ကြွေထည် • ရန်ကုန်",
        text: "Thank you for sharing this! Saved me hours of searching for boxes.",
        textMy: "မျှဝေပေးလို့ ကျေးဇူးအများကြီးတင်ပါတယ်ရှင့်! ဘူးဆိုင်ရှာနေတာနဲ့ အတော်ပဲ။",
        createdAt: "2h ago",
        createdAtMy: "လွန်ခဲ့သော ၂ နာရီ",
      },
    ],
  },
  {
    id: "c1",
    title: "Vanilla cupcake box",
    titleMy: "ဗနီလာကပ်ကိတ်ဘူး",
    creator: "Thiri Bakes • Yangon",
    creatorMy: "သီရိ မုန့်ဆိုင် • ရန်ကုန်",
    price: "12,000 MMK",
    priceMy: "၁၂,၀၀၀ ကျပ်",
    tag: "Baking",
    imageUrl: "/images/products/p0.jpg",
    caption:
      "Used the 3-step customer reply formula from YAUNG NI and booked 10 weekend boxes without missing a single delivery note.",
    captionMy:
      "ရောင်နီမှ သင်ယူခဲ့သော ဖောက်သည်ပြန်ဖြေနည်း အဆင့် ၃ ဆင့်ကို အသုံးပြုပြီး စနေ-တနင်္ဂနွေ အော်ဒါ ၁၀ ဘူးလုံးကို ပို့ဆောင်ချက်တစ်ခုမှ မလွဲဘဲ လက်ခံနိုင်ခဲ့ပါပြီ။",
    emoji: "🧁",
    createdAt: "2h ago",
    createdAtMy: "လွန်ခဲ့သော ၂ နာရီ",
    reactions: { heart: 14, bloom: 8, spark: 5 },
    comments: [
      {
        id: "cm-1",
        author: "Su Su • Sanchaung",
        authorMy: "စုစု • စမ်းချောင်း",
        text: "Congratulations! The cupcakes look so soft — can I pre-order 2 boxes for Saturday?",
        textMy: "ဂုဏ်ယူပါတယ်ရှင့်! ကပ်ကိတ်လေးတွေ အရမ်းစားချင်စရာကောင်းတယ် — စနေနေ့အတွက် ၂ ဘူး ကြိုမှာလို့ရမလား?",
        createdAt: "1h ago",
        createdAtMy: "လွန်ခဲ့သော ၁ နာရီ",
      },
      {
        id: "cm-2",
        author: "Hnin Wai",
        authorMy: "နှင်းဝေ",
        text: "The 3-step reply formula helped my shop too. Keep blooming!",
        textMy: "အဆင့် ၃ ဆင့် ပြန်ဖြေနည်းက ကျွန်မဆိုင်အတွက်လည်း အရမ်းအသုံးဝင်ပါတယ်။ ဆက်လက်အောင်မြင်ပါစေ!",
        createdAt: "45m ago",
        createdAtMy: "လွန်ခဲ့သော ၄၅ မိနစ်",
      },
    ],
  },
  {
    id: "c2",
    title: "Handwoven day bag",
    titleMy: "လက်ရက်နေ့စဉ်သုံးအိတ်",
    creator: "May Weaves • Mandalay",
    creatorMy: "မေ လက်ရက် • မန္တလေး",
    price: "38,000 MMK",
    priceMy: "၃၈,၀၀၀ ကျပ်",
    tag: "Crafts",
    imageUrl: "/images/products/p1.jpg",
    caption:
      "Added a 4-line care card inside every parcel and got 3 repeat orders this week from happy customers.",
    captionMy:
      "ပါဆယ်ထုပ်တိုင်းထဲမှာ ထိန်းသိမ်းနည်းကတ် ၄ ကြောင်း ထည့်ပေးလိုက်တာ ဒီအပတ်ထဲမှာပဲ ဖောက်သည်ဟောင်းတွေဆီက အော်ဒါ ၃ ခု ထပ်ရခဲ့ပါတယ်။",
    emoji: "🧶",
    createdAt: "5h ago",
    createdAtMy: "လွန်ခဲ့သော ၅ နာရီ",
    reactions: { heart: 19, bloom: 12, spark: 7 },
    comments: [
      {
        id: "cm-3",
        author: "Nandar Crafts",
        authorMy: "နန္ဒာ လက်မှု",
        text: "Love the woven texture and bow! Do you ship to Yangon as well?",
        textMy: "လက်ရက်လက်ရာနဲ့ ဖဲကြိုးလေး အရမ်းလှတယ်! ရန်ကုန်ကိုလည်း ပို့ပေးပါသလား?",
        createdAt: "3h ago",
        createdAtMy: "လွန်ခဲ့သော ၃ နာရီ",
      },
    ],
  },
  {
    id: "c3",
    title: "Daisy ceramic mug",
    titleMy: "ဒေစီပန်း ကြွေခွက်",
    creator: "Clay by Hnin • Yangon",
    creatorMy: "နှင်း ကြွေထည် • ရန်ကုန်",
    price: "18,500 MMK",
    priceMy: "၁၈,၅၀၀ ကျပ်",
    tag: "Art",
    imageUrl: "/images/products/p2.jpg",
    caption:
      "Hand-painted stoneware mug photographed using natural morning window light from the YAUNG NI photo guide.",
    captionMy:
      "ရောင်နီ ဓာတ်ပုံရိုက်နည်းလမ်းညွှန်အတိုင်း မနက်ခင်းပြတင်းပေါက်အလင်းရောင်ဖြင့် ရိုက်ကူးထားသော လက်ရေးပန်းချီ ကြွေခွက်လေးပါ။",
    emoji: "🎨",
    createdAt: "1d ago",
    createdAtMy: "လွန်ခဲ့သော ၁ ရက်",
    reactions: { heart: 16, bloom: 9, spark: 6 },
    comments: [
      {
        id: "cm-4",
        author: "May Thu • Mandalay",
        authorMy: "မေသူ • မန္တလေး",
        text: "The lighting makes the daisies pop! Ordering one for my desk.",
        textMy: "အလင်းရောင်လေးနဲ့ ဒေစီပန်းလေးတွေ အရမ်းပေါ်လွင်တယ်! စားပွဲတင်ဖို့ တစ်ခွက်မှာချင်ပါတယ်။",
        createdAt: "18h ago",
        createdAtMy: "လွန်ခဲ့သော ၁၈ နာရီ",
      },
    ],
  },
  {
    id: "c4",
    title: "Pilea in terracotta",
    titleMy: "မြေအိုးစိုက် အလှပင်",
    creator: "Green Corner • Yangon",
    creatorMy: "အစိမ်းရောင်ထောင့် • ရန်ကုန်",
    price: "14,000 MMK",
    priceMy: "၁၄,၀၀၀ ကျပ်",
    tag: "Plants",
    imageUrl: "/images/products/p3.jpg",
    caption:
      "Easy-care indoor Pilea in a handmade terracotta pot — includes watering schedule card for busy homes.",
    captionMy:
      "ပြုစုရလွယ်ကူသော အိမ်တွင်းအလှပင်နှင့် လက်လုပ်မြေအိုး — အလုပ်များသော အိမ်ရှင်မများအတွက် ရေလောင်းအချိန်ဇယားကတ် ပါဝင်ပါသည်။",
    emoji: "🪴",
    createdAt: "1d ago",
    createdAtMy: "လွန်ခဲ့သော ၁ ရက်",
    reactions: { heart: 12, bloom: 10, spark: 4 },
    comments: [],
  },
  {
    id: "c5",
    title: "Wildflower embroidery",
    titleMy: "တောပန်းချည်ထိုး လက်ရာ",
    creator: "Su Stitches • Bago",
    creatorMy: "စု ချည်ထိုးလက်ရာ • ပဲခူး",
    price: "26,000 MMK",
    priceMy: "၂၆,၀၀၀ ကျပ်",
    tag: "Crafts",
    imageUrl: "/images/products/p4.jpg",
    caption:
      "Practiced my product caption during baby's nap time and scored 92/100 in Skill Passport! Sharing my latest hoop.",
    captionMy:
      "ကလေးအိပ်ချိန်လေးမှာ Product Caption လေ့ကျင့်ပြီး Skill Passport မှာ 92/100 ရခဲ့ပါတယ်! နောက်ဆုံးချည်ထိုးလက်ရာလေး မျှဝေလိုက်ပါတယ်။",
    emoji: "🌸",
    createdAt: "2d ago",
    createdAtMy: "လွန်ခဲ့သော ၂ ရက်",
    reactions: { heart: 22, bloom: 14, spark: 9 },
    comments: [],
  },
  {
    id: "c6",
    title: "Daisy candle set",
    titleMy: "ဒေစီပန်း ဖယောင်းတိုင်အစုံ",
    creator: "Dawn Studio • Yangon",
    creatorMy: "ရောင်နီ စတူဒီယို • ရန်ကုန်",
    price: "17,000 MMK",
    priceMy: "၁၇,၀၀၀ ကျပ်",
    tag: "Art",
    imageUrl: "/images/products/p5.jpg",
    caption:
      "Natural beeswax daisy candles — priced fairly with a 40% profit margin using the YAUNG NI costing lesson.",
    captionMy:
      "ရောင်နီ ဈေးနှုန်းတွက်ချက်မှုသင်ခန်းစာအတိုင်း ၄၀% အမြတ်ကျန်အောင် စနစ်တကျဈေးသတ်မှတ်ထားသော သဘာဝပျားဖယောင်းတိုင်အစုံပါ။",
    emoji: "🕯️",
    createdAt: "2d ago",
    createdAtMy: "လွန်ခဲ့သော ၂ ရက်",
    reactions: { heart: 15, bloom: 7, spark: 5 },
    comments: [],
  },
  {
    id: "c-win-1",
    title: "Landed my first 2-hour/day remote Online Shop Assistant role!",
    titleMy: "Skill Passport နဲ့ ပထမဆုံး အိမ်မှလုပ်ရတဲ့ အွန်လိုင်းဆိုင်အကူအလုပ် ရခဲ့ပါပြီ!",
    creator: "Phyu Sin • Mandalay",
    creatorMy: "ဖြူစင် • မန္တလေး",
    price: "Skill Win",
    priceMy: "အောင်မြင်မှု",
    tag: "Skill Win",
    caption:
      "After a 3-year caregiving break I had no updated CV. I completed 3 micro-skills in 15-minute nap-time blocks, generated my Skill Passport, and got hired by a women-owned bakery page with zero fees!",
    captionMy:
      "ကလေးထိန်းရင်း ၃ နှစ်လောက် အလုပ်နားထားတော့ CV အသစ်မရှိခဲ့ပါဘူး။ ကလေးအိပ်ချိန် ၁၅ မိနစ်စီနဲ့ သင်ခန်းစာ ၃ ခုပြီးအောင်လုပ်ပြီး Skill Passport နဲ့လျှောက်လိုက်တာ ကြိုတင်ငွေလုံးဝမလိုဘဲ အမျိုးသမီးပိုင် မုန့်ဆိုင်အကူအလုပ် ရခဲ့ပါပြီရှင့်!",
    emoji: "🌸",
    createdAt: "2d ago",
    createdAtMy: "လွန်ခဲ့သော ၂ ရက်",
    reactions: { heart: 31, bloom: 22, spark: 18 },
    comments: [
      {
        id: "cm-win-1",
        author: "Su Su • Sanchaung",
        authorMy: "စုစု • စမ်းချောင်း",
        text: "So inspiring! Congratulations Phyu Sin — this gives me confidence to finish my Skill Passport too.",
        textMy: "အရမ်းအားတက်စရာကောင်းပါတယ်! ဂုဏ်ယူပါတယ် မဖြူစင် — ကျွန်မလည်း Skill Passport ပြီးအောင်ဆက်လုပ်ဖို့ အားရှိသွားပြီ။",
        createdAt: "1d ago",
        createdAtMy: "လွန်ခဲ့သော ၁ ရက်",
      },
    ],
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

const BURMESE_DIGITS = "၀၁၂၃၄၅၆၇၈၉";

function normalizeSafetyText(s: string) {
  return s
    .toLowerCase()
    .replace(/[၀-၉]/g, (d) => String(BURMESE_DIGITS.indexOf(d)))
    // Remove negated or harmless phrases so they do not trigger rules
    .replace(
      /\b(no|zero|without|not)\s+(any\s+)?(deposit|registration fee|upfront fee|starter fee|fees?)\b/g,
      " "
    )
    .replace(/\b(direct|bank|salary|payroll)\s+deposit\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  const combined = normalizeSafetyText(`${title} ${description} ${pay}`);
  const violations: string[] = [];

  const upfrontFeePatterns = [
    /\bdeposit\b/,
    /registration fee/,
    /upfront fee/,
    /starter fee/,
    /processing fee/,
    /pay[^.]{0,30}to (apply|start|join)/,
    /(send|transfer|pay)\b[^.\n]{0,40}\d[\d,]*\s*(mmk|ks|kyat)[^.\n]{0,40}\b(first|before|to start|to apply|to join|for (training|kit|registration|uniform|materials))\b/,
    // TODO(MY): Confirm Burmese fee terms with a native Burmese speaker
    /စပေါ်ငွေ/,
    /စရန်ငွေ/,
    /ကြိုတင်ငွေ/,
    /လျှောက်လွှာကြေး/,
    /ဝင်ကြေး/,
    /ဝင်ခ/,
  ];

  if (upfrontFeePatterns.some((re) => re.test(combined))) {
    violations.push(
      "Prohibited upfront/registration/deposit fee request detected (violates Yaung Ni Zero-Fee Policy)."
    );
  }

  const credentialPatterns = [
    /bank pin/,
    /kbzpay pin/,
    /wavepay pin/,
    /otp code/,
    /send your nrc photo/,
    /nrc photo/,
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
