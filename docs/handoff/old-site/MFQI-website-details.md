# Markazu Faizil Quran Al-Islami Dhaka — ওয়েবসাইটের পূর্ণ বিবরণ

- **সাইট:** https://mfqi.netlify.app/
- **দেখার তারিখ:** ১১ ডিসেম্বর ২০২৬
- **নোট:** সেকশনের ভেতরের লেখা ইংরেজি মোডে পড়া হয়েছে; বাংলা ও আরবিতে হেডার, মেনু আর hero মিলিয়ে দেখা হয়েছে, বাকি সেকশনের অনুবাদ লাইন ধরে মেলানো হয়নি।

## একনজরে

| বিষয় | যা আছে |
|---|---|
| সাইটের ধরন | এক পেজের (one-page) স্ট্যাটিক সাইট, মেনু অ্যাংকর লিংকে (#home, #about…) স্ক্রল করে |
| হোস্টিং | Netlify (নিচে "Powered by Netlify" ব্যাজ) |
| ভাষা | ৩টি: বাংলা (ডিফল্ট), العربية, English |
| থিম | ২টি: লাইট (ডিফল্ট) ও ডার্ক |
| ফন্ট | ৫টি Google Font পরিবার |
| ফোন নম্বর | ৪টি আলাদা নম্বর |
| ইমেইল | ২টি |
| মূল সেকশন | ১৩টি (id সহ), সাথে টপ বার, হেডার, ফুটার |
| ছবি | মোট ১১৭টি |
| ফর্ম | ১টি (যোগাযোগ ফর্ম, WhatsApp-এ পাঠায়) |

## ফন্ট (৫টি)

| ফন্ট | ওজন | কোথায় |
|---|---|---|
| Inter | 400, 500, 600, 700 | ইংরেজি মোডের বডি টেক্সট |
| Hind Siliguri | 400, 500, 600, 700 | বাংলা মোডের বডি টেক্সট |
| Noto Serif Bengali | 600, 700, 800 | হেডিং (CSS ভ্যারিয়েবল `--head`) |
| Cairo | 500, 600, 700, 800 | আরবি মোডের বডি ও হেডিং |
| Amiri | 400, 700 | আরবি ফলব্যাক |

- ইংরেজিতে স্ট্যাক `Inter, "Hind Siliguri", sans-serif`, বাংলায় `"Hind Siliguri", sans-serif`, আরবিতে `Cairo, Amiri, sans-serif`।
- আরবি মোডেও ৫৫টি এলিমেন্টে হেডিং ফন্ট স্ট্যাক `"Noto Serif Bengali", "Hind Siliguri", serif` থেকে যায়।

## ভাষা (৩টি)

| ভাষা | `lang` | দিক | বিশেষ |
|---|---|---|---|
| বাংলা | bn | LTR | ডিফল্ট; সংখ্যা বাংলা অঙ্কে (০১২৩…) রূপান্তর হয় |
| العربية | ar | RTL | পুরো লেআউট ডান থেকে বামে উল্টে যায় |
| English | en | LTR | — |

- টপ বারের ৩টি বাটনে ভাষা বদলায়; পেজের `<title>`-ও অনুবাদ হয়।
- পছন্দ `localStorage`-এ `mfqi_lang` নামে সেভ থাকে; URL-এ `?lang=` দিয়েও সেট করা যায়।
- অনুবাদ আলাদা ফাইলে: `i18n.js` (প্রায় ৬৮ KB)।
- বাংলা মেনু: হোম · পরিচিতি · বিভাগ ও ফলাফল · বিশ্বজয়ী অর্জন · মিডিয়া · গ্যালারি · ভর্তি · যোগাযোগ।
- আরবি মেনু: الرئيسية · عن المركز · الأقسام · الإنجازات · الإعلام · المعرض · القبول · اتصل بنا।
- ইংরেজি মোডেও কিছু জিনিস বাংলায় থাকে: ছবির alt টেক্সট, ভিডিও কার্ডের ব্যাজ (যেমন "৬.২ কোটি ভিউ"), মেনু ও লাইটবক্স বাটনের লেবেল।

### তিন ভাষায় শিরোনাম

| ভাষা | পেজ টাইটেল | Hero লাইন |
|---|---|---|
| বাংলা | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা \| বিশ্ব মানের হাফেজ ও আলেম গড়ার নির্ভরযোগ্য প্রতিষ্ঠান | বিশ্ব মানের হাফেজ ও আলেম গড়ার নির্ভরযোগ্য প্রতিষ্ঠান। |
| العربية | مركز فيض القرآن الإسلامي دكا \| مؤسسة رائدة لإعداد الحفاظ والعلماء العالميين | مؤسسة موثوقة لإعداد الحفاظ والعلماء بمستوى عالمي. |
| English | Markazu Faizil Quran Al-Islami Dhaka \| Premier Institution for World-Class Huffaz & Scholars | A trusted institution dedicated to nurturing world-class Huffaz and Islamic scholars. |

## লাইট ও ডার্ক মোড

- টপ বারের 🌙 বাটনে বদলায় (ডার্কে আইকন ☀️ হয়); `<html data-theme="light|dark">` দিয়ে কাজ করে।
- পছন্দ `localStorage`-এ `mfqi_theme` নামে সেভ থাকে; URL-এ `?theme=` দিয়েও সেট হয়।

| ভ্যারিয়েবল | লাইট | ডার্ক |
|---|---|---|
| bg (পেজ ব্যাকগ্রাউন্ড) | #fcfcf9 | #071712 |
| ink (টেক্সট) | #17251f | #e8f3ee |
| muted | #5b6b63 | #9eb6ac |
| soft | #eef6f1 | #0c241c |
| shadow | 0 14px 40px rgba(7, 59, 46, .12) | 0 16px 44px rgba(0, 0, 0, .48) |
| হেডার | সাদা (97% অস্বচ্ছ) | #071712 (96% অস্বচ্ছ) |

ব্র্যান্ড রং দুই মোডেই এক:

- **সবুজ:** g-950 #04241c, g-900 #073b2e, g-800 #0b4d3b, g-700 #11694f, g-600 #1b8a4c
- **অ্যাকসেন্ট:** lime #9cc93b, teal #1a8fc0, gold #e0b33a, gold-2 #f3d27a
- **পদক:** silver #d4dce0, bronze #df9e6c
- **কর্নার রেডিয়াস:** 18px

## টেকনিক্যাল গঠন

- **ফাইল:** নিজস্ব ১টি CSS, Google Fonts CSS, `i18n.js`, `script.js` (প্রায় ৩২ KB)। আরও একটি `hud` নামের স্ক্রিপ্ট আছে, সম্ভবত Netlify-র নিজস্ব; ভেতরটা দেখা হয়নি।
- **রেসপন্সিভ ব্রেকপয়েন্ট:** 1100px, 960px, 640px; ছোট স্ক্রিনে হ্যামবার্গার মেনু বাটন আছে।
- **হেডার:** sticky, স্ক্রল করলেও উপরে থাকে।
- **Hero ব্যাকগ্রাউন্ড:** গাঢ় সবুজের ওপর teal ও lime রঙের radial-gradient।
- **SEO:** meta description বাংলায় আছে ("মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা — ২০১৪ সালে প্রতিষ্ঠিত, হিফজ, কিতাব (দাওরায়ে হাদীস), আদব ও ইফতা বিভাগ। ৬৭/১ হরিরামপুর, মিরপুর-১, ঢাকা-১২১৬।"), favicon আছে।
- **যা নেই:** og:image, JSON-LD স্কিমা, manifest।
- **সেকশন id:** `#home`, `#board-results` (`#board-2026`, `#board-2025`, `#board-2024`), `#about`, `#founder`, `#achievements`, `#national`, `#press`, `#departments`, `#media`, `#gallery`, `#admission`, `#support-faq`, `#contact`।

## সেকশন ধরে কোথায় কী

### ০. টপ বার

- ২টি ফোন (01777-754011, 01612-222026), ইমেইল (mfqi.dhaka@gmail.com), ঠিকানা (67/1 Harirampur, Mirpur-1, Dhaka-1216)
- ভাষার ৩ বাটন, থিম বাটন, Facebook ও YouTube আইকন

### ১. হেডার

- লোগো ও নাম (Markazu Faizil Quran / Al-Islami Dhaka)
- ৮টি মেনু: Home, About, Departments, Achievements, Media, Gallery, Admission, Contact (শেষটা বাটন আকারে)

### ২. Hero (`#home`)

- শিরোনাম, এক লাইনের পরিচিতি, বড় গোল লোগো
- ৩টি বাটন: View Global Wins, Watch Recitations, Admission Syllabus
- ২টি ভাসমান কার্ড: "6+ Countries – International 1st Place", "98 Merit Ranks – Befaq & Haiya 2026"
- "Bangladesh's Pride on the World Stage" স্ট্রিপে ৭ দেশ: সৌদি, দুবাই, ইরান, তুরস্ক, কুয়েত, মালয়েশিয়া (সব ১ম), UK (৩য়)

**বোর্ড ফলাফল (`#board-results`) — "Our Excellence in Befaq & Al-Haiatul Ulya", ৩টি ট্যাব:**

- **2026 (৪৯তম বেফাক):** ২১৯ পরীক্ষার্থী, ১৯০ মুমতাজ, ৯৮ মেধাতালিকা
  - Dawra-e-Hadith (9th Haiya): Adnan Ahmad (6th), Arifur Rahman (19th) · ২৫ জনে ১৪ মুমতাজ, ৯ জায়্যিদ জিদ্দান, ২ জায়্যিদ
  - Sharhe Bekaya: Labib Masrur (1st), Omar Faruq (3rd) — মেধাতালিকায় ১৭ জন
  - Kafiya: Nabil Noman (1st) — মেধাতালিকায় ৪ জন
  - Ibtedayi: Noman (4th), Siam Ahmad (5th) — মেধাতালিকায় ২৫ জন
  - Nahbemir: মেধাতালিকায় ১৫ জন
  - Mishkat: মেধাতালিকায় ১ জন
  - Hifz Department: ১ম (১), ২য় (১১), ৩য় (২২) — মোট ৩৪
- **2025 (৪৮তম বেফাক):** Sharhe Bekaya 1st — Niyamatullah Ridwan; Kafiya 1st — Labib Masrur; ৮ম হাইয়া: ২২ পরীক্ষার্থী · ৬ মুমতাজ · ১৪ জায়্যিদ জিদ্দান · ২ জায়্যিদ · মেধায় ২৯তম
- **2024 (৪৭তম বেফাক):** ১৩৩ পরীক্ষার্থী; কিতাব বিভাগে ২২ জন মেধাতালিকায় (Mishkat 6 · Sharhe Bekaya 4 · Nahbemir 12); হিফজ বিভাগে ৩৯ জন (১ম 12 · ২য় 14 · ৩য় 13)

**"📢 Latest" টিকার (৫টি খবর):**

1. 66th Malaysia International Quran Competition 2026-এ ১ম — Hafez Ihtishamul Haque Hira
2. UK International Hifzul Quran Competition 2026-এ ৩য় — Hafez Sheikh Saad Muhammad Nur
3. 49th Befaq & Haiya 2026: ২১৯ জনে ১৯০ মুমতাজ ও ৯৮ মেধাস্থান
4. ৫ বছর খেদমত পূর্ণ করা উস্তাদদের মাদরাসার খরচে উমরাহ
5. ভর্তির জন্য ফোন: +880 1720-107288 (Hifz) · +880 1612-222026 (Kitab)

### ৩. About (`#about`)

- আল ফায়েজ মিডিয়া ব্যানার ছবি
- ৪টি ফিচার কার্ড:
  - CCTV Security — পুরো ক্যাম্পাস ২৪/৭ CCTV-তে
  - Befaq & Haiya — কওমি মাদরাসা বোর্ডের অধিভুক্ত
  - Student Forum — আল ফায়েজ ছাত্র সংসদ ও বার্ষিক প্রতিযোগিতা
  - Teacher Honor — ৫ বছর খেদমতের পর স্পনসর্ড উমরাহ
- শিরোনাম: "A Decade of Serving the Holy Quran"
- পরিচিতি (২ অনুচ্ছেদ): হরিরামপুর, মিরপুর-১-এর কওমি মাদরাসা (শহীদ বুদ্ধিজীবী স্মৃতিসৌধ ও দারুসসালাম থানার পাশে); ২০১৪ সালে মুফতি মুরতাজা হাসান ফয়েজী মাসুম প্রতিষ্ঠা করেন; ১২ বছরে "বিশ্বজয়ী হাফেজদের আঁতুড়ঘর" হিসেবে পরিচিত। নাজেরা ও হিফজ থেকে ইবতেদায়ী, দাওরায়ে হাদীস পর্যন্ত কিতাব, আদব ও ইফতা।
- **Our Mission:** বিশুদ্ধ তাজবীদ, মজবুত হিফজ ও গভীর ইসলামী জ্ঞানের মাধ্যমে বিশ্ব মানের হাফেজ ও আলেম গড়া।
- **Our Vision:** ইলম, আমল ও উত্তম চরিত্রে সমৃদ্ধ আদর্শ প্রজন্ম গড়া।
- **নেতৃত্ব (৩ জন):**
  - Mufti Murtaza Hasan Faizee Masum — Founder Director, Shaykhul Hadith & Academic Secretary
  - Hafez Mawlana Qari Abdullah Al Mamun — Deputy Director & Head of Hifz Department
  - Mufti Hossain Ahmad Rahmani — Dean of Residential Affairs (Nazem-e-Darul Iqama)

### ৪. Educational Philosophy (id নেই)

"How World-Champion Huffaz Are Made" — প্রতিষ্ঠাতা পরিচালকের সাক্ষাৎকার থেকে ৫টি নীতি:

1. **Three-Way Dedication** — ছাত্র, শিক্ষক ও প্রতিষ্ঠানের সম্মিলিত শৃঙ্খলা ও মেহনত
2. **Teachers' Sacrifice** — সারা বছর ব্যক্তিগত তত্ত্বাবধান
3. **Hifz & Character** — শুধু মুখস্থ নয়, চরিত্র ও ইলম গঠন
4. **Multi-Skill Mastery** — হুসনে সওত, মুতাশাবিহাত, আরবি-বাংলা-উর্দু-ইংরেজিতে বক্তৃতা
5. **Sincerity & Tawakkul** — কুরআনের ভালোবাসা, দোয়া ও আল্লাহর ওপর ভরসা

### ৫. Founder (`#founder`)

- ছবি ও নাম: Mufti Murtaza Hasan Faizee Masum (Founder & Director)
- ৩টি পদবি:
  - Founder Director & Shaykhul Hadith — Markazu Faizil Quran Al-Islami Dhaka
  - Khatib — Gulshan Society Jame Masjid, Gulshan-2, Dhaka
  - Principal & Shaykhul Hadith — Jamia Islamia Imdadul Ulum Bagnibari, Savar
- ব্যক্তিগত যোগাযোগ: +880 1671-516025 · masummfqi@gmail.com
- প্রকাশিত বই: Khutubate Foyezi (Jumu'ah Sermons, Vol. 1–4); প্রকাশক Maktabatul Azhar ও Darut Takbir; Wafilife ও Rokomari লিংক
- উক্তি: "O Allah! Accept me as a humble servant of Your Deen."
- লিংক: Jumu'ah Bayans (@gsjmasjid), Facebook Page (90K+), Facebook Profile (70K+)
- **জুমার বয়ান (৪টি ভিডিও কার্ড)**, "Browse All Bayans (799+ Videos)" লিংক সহ:
  - Jumu'ah Bangla Discussion — Gulshan Society Jame Masjid (04 Dec 2026)
  - Importance & Virtues of Salah — Special Jumu'ah Lecture (5.1K Views)
  - Voluntary Fasts: Six of Shawwal & Nine of Dhul-Hijjah (3K Views)
  - Ramadan: The Month of Taqwa Training (Part 1) (2.6K Views)

### ৬. International Achievements (`#achievements`)

- ২ ধরনের ফিল্টার: পজিশন অনুযায়ী (All, ১ম, ৩য়, Special Honors) এবং দেশ অনুযায়ী (১০ দেশ: Saudi Arabia, Dubai, Iran, Turkey, Kuwait, Malaysia, United Kingdom, Algeria, Libya, Egypt)
- মোট ১৩টি কার্ড; প্রতিটিতে ছবি, পদক ব্যাজ, দেশ, নাম, প্রতিযোগিতা, বিবরণ, ভিডিও বা পোস্টার লিংক

**১ম স্থান — World Champions (৮টি):**

| হাফেজ | প্রতিযোগিতা | বিবরণ |
|---|---|---|
| Hafez Ihtishamul Haque Hira | 66th Malaysia International Quran Competition (Hifz Group) — Oct 2026 | কানাইঘাট, সিলেট · ৩৮ দেশে যৌথ ১ম, স্কোর ৯৭ · পুরস্কার 40,000 MYR, ট্রফি, উমরাহ |
| Hafez Anas Mahfuz | 13th Kuwait International Hifzul Quran Competition (Junior Group) — Nov 2024 | উলপুর, গোপালগঞ্জ (বয়স ১২) · ৭৪ দেশে ১ম, ১৩ বছর পর বাংলাদেশের জয় |
| Hafez Muaz Mahmud | 9th Turkey International Hifzul Quran Competition — Oct 2024 | চাঁদপুর (বয়স ১৮) · ১২৩ দেশে ১ম · প্রেসিডেন্ট এরদোয়ানের হাত থেকে পুরস্কার |
| Hafez Muaz Mahmud | 44th King Abdulaziz International Hifzul Quran Competition, Makkah — Aug 2024 | মসজিদুল হারামে ১৫ পারা গ্রুপে ১ম |
| Hafez Saleh Ahmad Takrim | 26th Dubai International Holy Quran Award — Apr 2023 | নাগরপুর, টাঙ্গাইল · 250,000 AED পুরস্কার |
| Hafez Saleh Ahmad Takrim | 38th Iran International Hifzul Quran Competition, Tehran — Mar 2022 | ১৩ বছর বয়সে বিশ্বে ১ম |
| Hafez Fazle Rabbi | Algeria International Hifzul Quran Competition 2026 | বাংলাদেশ বাছাইয়ে ১ম, বিশ্বে ৫ম |
| Hafez Fazle Rabbi | Malaysia International Hifzul Quran Competition 2025 (Bangladesh National Trials) | বাংলাদেশ থেকে ১ম হয়ে প্রতিনিধিত্ব |

**৩য় স্থান (২টি):**

| হাফেজ | প্রতিযোগিতা | বিবরণ |
|---|---|---|
| Hafez Saleh Ahmad Takrim | 42nd King Abdulaziz International Hifzul Quran Competition, Makkah — Sep 2022 | ১১১ দেশের ১৫৩ প্রতিযোগীর মধ্যে ৩য় · 100,000 SAR |
| Hafez Sheikh Saad Muhammad Nur | Habibul Quran UK International Hifzul Quran Competition, Bolton — Aug 2026 | Group A2-তে ১১০ প্রতিযোগীর মধ্যে ৩য় · কিতাব বিভাগ |

**বিশেষ সম্মাননা (৩টি):**

| হাফেজ | প্রতিযোগিতা | বিবরণ |
|---|---|---|
| Hafez Saleh Ahmad Takrim | 10th Libya International Hifzul Quran Competition, Benghazi — May 2022 | বিশ্বে ৭ম ও সর্বকনিষ্ঠ প্রতিযোগীর সম্মাননা |
| Hafez Fazle Rabbi | Egypt International Hifzul Quran Competition — 2019 | বাংলাদেশের আনুষ্ঠানিক প্রতিনিধি |
| Hafez Nuruddin Zakaria & Mahmudul Hasan Ashrafi | 46th King Abdulaziz International Quran Competition, Makkah — 2026 | সাবেক ছাত্র; ১৩৩ দেশে ১৫ পারায় ১ম (নুরুদ্দীন), ৩০ পারায় ৩য় (মাহমুদুল হাসান) |

- নিচে পুরো প্লেলিস্টের লিংক: "Watch Full International Competition Playlist (15 Videos)"

### ৭. National Achievements (`#national`)

- ৪টি ফিল্টার: All, ১ম (Champions), ২য় (Runners-Up), ৩য়
- মোট ৮টি কার্ড

| স্থান | হাফেজ | প্রতিযোগিতা |
|---|---|---|
| ১ম | Hafez Saleh Ahmad Takrim | Banglavision 'Pobitro Quraner Alo' — 2020 |
| ১ম | Hafez Asadullah Abir | Royal Saudi Embassy Dhaka Hifzul Quran Competition — 2024 |
| ১ম | Hafez Ihtishamul Haque Hira | RTV Ramadan Hifzul Quran Competition — 2026 |
| ১ম | Hafez Jamil Bin Nuh | Channel 24 Ramadan Hifzul Quran Competition — 2026 |
| ২য় | Hafez Fazle Rabbi | Banglavision 'Pusti Pobitro Quraner Alo' — 2019 |
| ২য় | Hafez Tahmid Chowdhury | BTV Ramadan Hifzul Quran Competition — 2026 |
| ৩য় | Hafez Anas Mahfuz | NTV 'PHP Quraner Alo' |
| ৩য় | Hafez Tanvir Hasan | Banglavision Ramadan Hifzul Quran Competition — 2026 |

- ব্যানার: "21 Grand Finalists in Ramadan 2025 TV Competitions" — BTV ৮, Channel 24 ৪, RTV ৩, NTV ২, GTV ২, Banglavision ১, DBC ১

### ৮. Press (`#press`)

- শিরোনাম: "Markazu Faizil Quran in National Media"
- ৯টি গণমাধ্যমের নাম: Prothom Alo, Kaler Kantho, Jugantor, Dhaka Post, Daily Inqilab, Desh Rupantor, The Daily Star, Our Islam 24, Sonali News
- ২টি ভিডিও রিপোর্ট:
  - Kaler Kantho — "The Dhaka Madrasa Famous as the 'Cradle' of World-Champion Huffaz"
  - Sonali News — "How World-Champion Huffaz Are Trained — Founder Director Explains"
- "State & Civic Receptions" (৪টি পয়েন্ট):
  - Bangabhaban Presidential Reception
  - Ministry of Religious Affairs & Islamic Foundation
  - Grand Airport Receptions (ছাদখোলা বাসে সংবর্ধনা)
  - National TV Stages: Banglavision, NTV, RTV, Channel 24, BTV, Maasranga, GTV, DBC

### ৯. Departments (`#departments`)

| নং | বিভাগ | বিবরণ | ফোন |
|---|---|---|---|
| 01 | Hifz & Nazera | বিশুদ্ধ তাজবীদ, মজবুত হিফজ, হুসনে সওত, মুতাশাবিহাত, আন্তর্জাতিক প্রতিযোগিতার প্রস্তুতি | 01720-107288 · 01777-754011 |
| 02 | Kitab | ইবতেদায়ী ও তাইসীর থেকে দাওরায়ে হাদীস; বেফাক ও হাইয়ার সিলেবাস; ৪ ভাষায় বক্তৃতা | 01612-222026 |
| 03 | Adab (Arabic Literature) | আরবি ভাষা, সাহিত্য, রচনা, অনুবাদ | 01612-222026 |
| 04 | Ifta | দাওরা ফারেগদের জন্য ফিকহ ও ফতোয়া গবেষণা | 01612-222026 |

### ১০. Media (`#media`)

- শিরোনাম: "YouTube Videos & Recitation Gallery" — Al Fayez Media (@AlFayezMedia), 441+ ভিডিও, 174M+ ভিউ
- ১৩টি প্লেলিস্ট চিপ: International Hifz Competitions, Hafez Saleh Ahmad Takrim, Dastare Fazilat & Khatme Bukhari, Annual Competition, Husne Sawt Recitations, Ayat-e-Mutashabihat, Q&A Recitations, Qira'at, Arabic Speeches, English Speeches, Bangla-Urdu Speeches, Nasheed & Ghazal, Hafez Belayet Ahmad
- ৪টি ফিল্টার: All Videos (24), Popular Recitations, International Contests, Events/Dars/Nasheed

**২৪টি ভিডিও কার্ড:**

1. Surah Al-Mulk in Soulful Voice — Hafez Saleh Ahmad Takrim (৬.২ কোটি ভিউ)
2. Surah Yasin — Hafez Saleh Ahmad Takrim (২ কোটি ভিউ)
3. Surah Ar-Rahman Full — World Champion Takrim (১.৯ কোটি ভিউ)
4. Surah Al-Waqiah in New Melody — Takrim (১.৫ কোটি ভিউ)
5. Heart-Touching Recitation — Surah Al-Fatiha (১.২ কোটি ভিউ)
6. Last Ten Surahs for Salah — Saleh Ahmad Takrim (৮০ লক্ষ ভিউ)
7. Last Three Verses of Surah Al-Baqarah — Champion Takrim (৭২ লক্ষ ভিউ)
8. Last Three Verses of Surah Al-Hashr — Soothing Recitation (৬৮ লক্ষ ভিউ)
9. Malaysia World Champion Hafez Ihtishamul Haque Hira Recitation (মালয়েশিয়া ২০২৬ · ১ম)
10. Turkey 1st Place Winner Hafez Muaz Mahmud Recitation (তুরস্ক ২০২৪ · ১ম)
11. Kuwait 1st Place Winner Hafez Anas Mahfuz Recitation (কুয়েত ২০২৪ · ১ম)
12. Dubai International Competition 2023 — Takrim Recitation (দুবাই ২০২৩ · ১ম)
13. UK World Quran Competition — Hafez Saad Nur Recitation (যুক্তরাজ্য ২০২৬ · ৩য়)
14. Dastare Fazilat for Dawra-e-Hadith, Adab, Ifta & Hifz Graduates (অনুষ্ঠান ২০২৬)
15. Arabic Speech — Hafez Saleh Ahmad Takrim (আরবি বক্তৃতা)
16. Best Nasheed — Markazu Faizil Quran (নাশিদ)
17. Grand Airport Reception for Hafez Ihtishamul Haque Hira (সংবর্ধনা ২০২৬)
18. Husne Sawt Recitation by Champion Hafez Ihtishamul Haque Hira (হুসনে সওত)
19. Heart-Touching Recitation by World Champion Hafez Muaz Mahmud (বিশ্বজয়ী মুয়াজ)
20. Q&A Round Soulful Quran Recitation (প্রশ্নোত্তর পর্ব)
21. Mesmerizing Husne Sawt Recitation — Markazu Faizil Quran (হুসনে সওত)
22. Sahih Bukhari Dars by Mawlana Mamunul Haque — Markazu Faizil Quran (খতমে বুখারী ২০২৬)
23. Mawlana Khalid Saifullah Ayubi on Markazu Faizil Quran (বিশেষ বক্তব্য)
24. Heartfelt Urdu Naat & Ghazal in Love of the Prophet ﷺ (নতুন নাত)

**৩টি CTA:**

- Subscribe on YouTube — @AlFayezMedia · 691K Subscribers · 441 Videos
- Like on Facebook — 181K Followers · 100% Recommended
- Partner Channel: Papree Holy Quran (@papreeholyquran)

### ১১. Gallery (`#gallery`)

শিরোনাম: "Campus & Events Photo Gallery" — ১০টি ছবি, লাইটবক্স সহ (বন্ধ, আগের, পরের বাটন):

1. Madrasa Office & Senior Ustads — ট্রফি আর্কাইভ, বেফাক-হাইয়া ফলাফল বোর্ড
2. Historic Open-Top Bus Reception — Hafez Muaz Mahmud-কে বিমানবন্দরে বরণ
3. Malaysia Champion Hafez Hira Reception — ঢাকা বিমানবন্দরে মিডিয়া ব্রিফিং
4. Dastare Fazilat & Khatme Bukhari Conference — গোলারটেক ঈদগাহ মাঠ
5. Hifzul Quran Competition 2026 — ক্রেস্ট ও পুরস্কার প্রদান
6. Student Award & Cheque Ceremony
7. Warm Airport Welcome
8. Annual Conference Main Stage
9. Renowned Guest Scholar on Stage
10. Grand Finale 2026

### ১২. Admission (`#admission`)

- শিরোনাম: "Admission Exam & Guidelines"
- নির্দেশনা: শিক্ষাবর্ষের শুরুতে (শাওয়াল) ভর্তি পরীক্ষার মাধ্যমে সীমিত আসন পূরণ; মেধাবী ছাত্র (শরহে বেকায়া থেকে আদব ও ইফতা) ও হিফজ প্রতিযোগিতা গ্রুপের জন্য বিশেষ ছাড়।
- **প্রয়োজনীয় কাগজ (৩টি):**
  - ২ কপি পাসপোর্ট সাইজ রঙিন ছবি
  - ছাত্রের জন্মনিবন্ধন / NID ফটোকপি
  - অভিভাবকের NID ফটোকপি
- **ক্যাম্পাসে আসার পথ:** মিরপুর-১ বা গাবতলী নেমে শহীদ বুদ্ধিজীবী স্মৃতিসৌধ ও দারুসসালাম থানা থেকে দক্ষিণ-পশ্চিমে রিকশায় 67/1 Harirampur।
- **বিভাগীয় ফোন:** Hifz & Nazera — 01720-107288, 01777-754011; Kitab, Adab & Ifta — 01612-222026; "Contact via WhatsApp" বাটন

**জামাতভিত্তিক ভর্তি পরীক্ষার সিলেবাস (১২টি ধাপ, Show/Hide বাটন সহ):**

| জামাত | সিলেবাস |
|---|---|
| Ifta Department | লিখিত: Hidayah Vol. 3, Nurul Anwar (Kitabullah)। মৌখিক: উন্মুক্ত |
| Adab Department | Shamail-e-Tirmidhi, Durus-e-Ilajiyyah, Qira'atur Rashidah Vol. 3, আরবি ও বাংলা রচনা |
| Takmil (Dawra-e-Hadith) | Mishkat Vol. 1, Hidayah Vol. 3 |
| Fazilat 2nd Year (Mishkat) | Jalalayn Vol. 1, Hidayah Vol. 1 |
| Fazilat 1st Year (Jalalayn) | Sharhe Bekaya Vol. 1, Nurul Anwar (Kitabullah) |
| Sanawiyyah Ulya (Sharhe Bekaya) | Kafiya, Quduri, Usulush Shashi |
| Sanawiyyah Ula (Kafiya) | Hidayatunnahu, Nurul Idah, Ilmus Sighah |
| Mutawassita-3 (Hidayatunnahu) | Nahbemir বা সমমান, Ilmus Sarf, Rawdatul Adab |
| Mutawassita-2 (Nahbemir) | Mizan/Ilmus Sarf, Esho Arbi Shikhi Vol. 2 ও 3, ফারসি |
| Mutawassita-1 (Mizan) | Esho Arbi Shikhi Vol. 1 ও Vol. 2-এর অর্ধেক, ৫ম শ্রেণির বাংলা, গণিত, ইংরেজি, উর্দু তিসরি |
| Ibtedayi | Hifzul Quran/Nazera, বাংলা, ইংরেজি ও গণিত (৩য়–৪র্থ শ্রেণি সমমান) |
| Hifz & Nazera Department | আগে মুখস্থ/পড়া অংশের ওপর ভর্তি পরীক্ষায় উত্তীর্ণ হতে হবে |

### ১৩. Support + FAQ (`#support-faq`)

**Sadaqah Jariyah — "Lillah Boarding, Zakat & Poor Fund":**

- লিল্লাহ বোর্ডিং ও গোরাবা ফান্ড এতিম, অসচ্ছল ও মেধাবী ছাত্রদের খাবার, আবাসন ও শিক্ষার খরচ বহন করে; যাকাত, ফিতরা ও সদকা শরিয়াহ (তামলীক) অনুযায়ী পরিচালিত।
- দান বা যাকাত পাঠানোর আগে বর্তমান অফিসিয়াল Bank / bKash / Nagad তথ্য নিশ্চিত করতে বলা আছে।
- ফোন 01777-754011 ও "Inquire on WhatsApp" বাটন (বাংলায় আগে থেকে লেখা মেসেজ সহ)

**Parent FAQs (৬টি প্রশ্ন, accordion):**

1. আবাসিক সুবিধা ও ক্যাম্পাস নিরাপত্তা আছে কি? — হ্যাঁ, আবাসিক ও অনাবাসিক দুটোই; পুরো ক্যাম্পাস CCTV-তে, আবাসিক তত্ত্বাবধান সহ।
2. ভর্তি পরীক্ষা কখন, কী কাগজ লাগে? — শিক্ষাবর্ষের শুরুতে (শাওয়াল); ২ কপি ছবি ও কাগজপত্র।
3. ভর্তি ফি ও মাসিক খরচ কীভাবে জানব? — বিভাগ ও আবাসিক অবস্থা অনুযায়ী ভিন্ন; ফোনে জানতে হবে।
4. মেধাবী বা অসচ্ছল ছাত্রদের জন্য ছাড়/বৃত্তি আছে কি? — হ্যাঁ, কিতাব, আদব, ইফতা ও হিফজ প্রতিযোগিতা গ্রুপের যোগ্য ছাত্রদের জন্য।
5. আন্তর্জাতিক প্রতিযোগিতার জন্য কীভাবে প্রস্তুত করা হয়? — অভিজ্ঞ হাফেজ ও কারীদের মাধ্যমে তাজবীদ, হুসনে সওত, মুতাশাবিহাতের বিশেষ প্রশিক্ষণ।
6. রমজানে বিশেষ কী কার্যক্রম থাকে? — হাফেজরা সারা দেশে তারাবীহ ও শবিনা খতম পড়ান এবং জাতীয় টিভি প্রতিযোগিতায় অংশ নেন।

### ১৪. Contact (`#contact`)

- শিরোনাম: "Get in Touch"
- ঠিকানা: 67/1 Harirampur, adjacent to Martyred Intellectuals Memorial & Darussalam Thana, Mirpur-1, Dhaka-1216
- ফোন: 01777-754011 · 01720-107288 · 01612-222026
- ইমেইল: mfqi.dhaka@gmail.com
- ফর্ম: Your Name, Mobile Number, Write your message, "Send via WhatsApp" বাটন
- Google Map (iframe) — "মাদরাসার অবস্থান"

### ১৫. ফুটার

- নাম, ট্যাগলাইন ("A trusted institution for nurturing world-class Huffaz & scholars."), "Established 2014"
- Quick Links (৫টি): About Us, Global Wins, Departments, YouTube Media, Admission & Syllabus
- যোগাযোগ: ঠিকানা; Hifz: 01720-107288 · 01777-754011; Kitab: 01612-222026; Email: mfqi.dhaka@gmail.com
- ৪টি সোশ্যাল লিংক: Madrasa Page, Al Fayez Media, YouTube, Principal Page
- কপিরাইট: "© Markazu Faizil Quran Al-Islami Dhaka · All Rights Reserved" (বছর স্বয়ংক্রিয়)
- "উপরে যান" (back-to-top) বাটন

## ফোন, ইমেইল ও লিংক

| ধরন | মান | ব্যবহার |
|---|---|---|
| ফোন | 01777-754011 | হিফজ, মূল নম্বর, WhatsApp |
| ফোন | 01720-107288 | হিফজ ও নাজেরা |
| ফোন | 01612-222026 | কিতাব, আদব, ইফতা |
| ফোন | 01671-516025 | প্রতিষ্ঠাতার ব্যক্তিগত |
| ইমেইল | mfqi.dhaka@gmail.com | মাদরাসা |
| ইমেইল | masummfqi@gmail.com | প্রতিষ্ঠাতা |
| WhatsApp | wa.me/8801777754011 | ভর্তি, দান ও যোগাযোগ ফর্ম |
| Facebook | facebook.com/markazufaizilquran | মাদরাসা পেজ |
| Facebook | facebook.com/AlFayezMedia | আল ফায়েজ মিডিয়া |
| Facebook | facebook.com/MurtajaMasum | প্রিন্সিপাল পেজ |
| Facebook | facebook.com/murtajahasan.masumfayzi | প্রিন্সিপাল প্রোফাইল |
| YouTube | youtube.com/@AlFayezMedia | মাদরাসার চ্যানেল |
| YouTube | youtube.com/@gsjmasjid | জুমার বয়ান |
| YouTube | youtube.com/@papreeholyquran | পার্টনার চ্যানেল |
| বই | wafilife.com, rokomari.com | খুতুবাতে ফয়েজী |

## যা সাইটে নেই

- অনলাইন ভর্তি ফর্ম বা আবেদন ব্যবস্থা (শুধু ফোন/WhatsApp)।
- ফি-র কোনো অঙ্ক (ফোনে জানতে বলা আছে)।
- দানের ব্যাংক/bKash/Nagad নম্বর (ফোনে নিশ্চিত করতে বলা আছে)।
- আলাদা কোনো পেজ; সব এক পেজে।
- যোগাযোগ ফর্মের নিজস্ব ব্যাকএন্ড; ফর্মে কোনো action নেই, বাটন WhatsApp-এ পাঠায়।
- og:image, JSON-LD স্কিমা, manifest।
