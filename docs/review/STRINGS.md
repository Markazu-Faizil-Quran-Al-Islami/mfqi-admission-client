# New and changed visible words, for the owner's approval before any merge

Each item of the overnight queue (2026-12-13) lists here every string it adds or changes: where it shows and the wording. Nothing here is approved until the owner says so in writing; `"reviewed"` stays `false`.

## Item 1 · Search visibility (branch `seo/home-search`)

The owner's brief gave the change ("MFQI" in brackets after the name; the English and Arabic descriptions begin with the name and "(MFQI)"); these are the results. They show in the browser tab and in search results, not on the page. Lengths: characters (Unicode code points; for Bengali also the letters as seen). A search result cuts a title at about 600px (roughly 55-60 Latin characters); "(MFQI)" ends at character 35-43 in every title, so the name and "MFQI" come first and no reordering was needed.

| Where | Before | After | Length |
|---|---|---|---|
| `/` title (`content/home/bn.json` → `meta.title`) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা \| বিশ্ব মানের হাফেজ ও আলেম গড়ার নির্ভরযোগ্য প্রতিষ্ঠান | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI) \| বিশ্ব মানের হাফেজ ও আলেম গড়ার নির্ভরযোগ্য প্রতিষ্ঠান | 98 characters (66 letters as seen); "(MFQI)" ends at 42 |
| `/` description (`meta.description`) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা — ২০১৪ সালে প্রতিষ্ঠিত, … | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI) — ২০১৪ সালে প্রতিষ্ঠিত, হিফজ, কিতাব (দাওরায়ে হাদীস), আদব ও ইফতা বিভাগ। ৬৭/১ হরিরামপুর, মিরপুর-১, ঢাকা-১২১৬। | 151 (114 as seen); ends at 42 |
| `/en` title (`content/home/en.json`) | Markazu Faizil Quran Al-Islami Dhaka \| Premier Institution for World-Class Huffaz & Scholars | Markazu Faizil Quran Al-Islami Dhaka (MFQI) \| Premier Institution for World-Class Huffaz & Scholars | 99; ends at 43 |
| `/en` description | A trusted institution dedicated to nurturing world-class Huffaz and Islamic scholars. | Markazu Faizil Quran Al-Islami Dhaka (MFQI) — a trusted institution dedicated to nurturing world-class Huffaz and Islamic scholars. | 131; ends at 43. "A" became "a" after the dash; no other change |
| `/ar` title (`content/home/ar.json`) | مركز فيض القرآن الإسلامي دكا \| مؤسسة رائدة لإعداد الحفاظ والعلماء العالميين | مركز فيض القرآن الإسلامي دكا (MFQI) \| مؤسسة رائدة لإعداد الحفاظ والعلماء العالميين | 82; ends at 35 |
| `/ar` description | مؤسسة موثوقة لإعداد الحفاظ والعلماء بمستوى عالمي. | مركز فيض القرآن الإسلامي دكا (MFQI) — مؤسسة موثوقة لإعداد الحفاظ والعلماء بمستوى عالمي. | 87; ends at 35 |

The joining dash " — " is the one the Bengali description already uses after the name.

## Item 2 · Phase 4, email and PDF (branch `phase-4/email-pdf`)

New file `content/pdf.json` (the words of the two PDFs, `"reviewed": false`). "Source" says where a string comes from; "new" means proposed here.

| Where | Wording | Source |
|---|---|---|
| Both PDFs, header, before the phones | মোবাইল: | the tested reference PDF (`docs/reference/pdf-bengali.ts.txt`) |
| Both PDFs, the number box | নিবন্ধন নং | as in the emails |
| Both PDFs, under the title | শিক্ষাবর্ষ: {session_label} | the reference PDF |
| Both PDFs, footer, when there are two pages or more | পৃষ্ঠা {page}/{pages} (e.g. পৃষ্ঠা ১/২) | new |
| Application PDF, title | ভর্তি আবেদনপত্র | docs/03 |
| Application PDF, beside the number | আবেদনের তারিখ | the reference PDF |
| Application PDF, the empty photo box | পাসপোর্ট সাইজ রঙিন ছবি | the form's photo label |
| Application PDF, after the answers | ছাত্র ও অভিভাবক উভয়ে অঙ্গীকারনামা পড়ে অনলাইনে সম্মতি দিয়েছেন ({date})। | new (docs/03: "a line that both pledges were accepted online") |
| Application PDF, signature lines | ছাত্রের স্বাক্ষর · অভিভাবকের স্বাক্ষর | new |
| Application PDF, office block title | অফিস কর্তৃক পূরণীয় | the paper form (docs/03); its five labels come from `form.json` → `office_use_only` |
| Application PDF, footer | এই আবেদনপত্রটি প্রিন্ট করে ভর্তি পরীক্ষার দিন সঙ্গে আনুন। | docs/03 |
| Result sheet, title | ভর্তি পরীক্ষার ফলাফল পত্র | docs/03 |
| Result sheet, beside the number | প্রকাশের তারিখ | new |
| Result sheet, section titles | শিক্ষার্থীর তথ্য · ফলাফল | new · the email rows' word |
| Result sheet, labels | ছাত্রের নাম · পিতার নাম · বিভাগ ও জামাত · ভর্তি পরীক্ষার তারিখ · ফলাফল · প্রাপ্ত নম্বর · নির্ধারিত জামাত · পরীক্ষকের মন্তব্য · ভর্তির শেষ তারিখ | the form, the email rows and the office block; "ভর্তি পরীক্ষার তারিখ" is new as a label |
| Result sheet, the result badge | উত্তীর্ণ / অনুত্তীর্ণ | `messages.json` → `status_labels` |
| Result sheet, marks | {marks} / {total} (e.g. ৮২ / ১০০) | new |
| Result sheet, for a pass: list title | ভর্তির সময় সঙ্গে আনুন | new |
| Result sheet, for a pass: first item of the list | এই ফলাফল পত্রের প্রিন্ট কপি | new; the other items are the old site's documents list (D2-3) |
| Result sheet, for a pass: the closing line | নির্ধারিত তারিখের মধ্যে এই ফলাফল পত্রটি সঙ্গে নিয়ে মাদরাসায় এসে ভর্তি সম্পন্ন করুন। | new |
| Result sheet, signature lines | পরীক্ষকের স্বাক্ষর · মুহতামিমের স্বাক্ষর | new (docs/03 names the examiner and the muhtamim) |
| Result sheet, footer | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা | the email signature without its dash |
| Registration email, the table (`messages.json` → `emails.registration.rows`) | নিবন্ধন নং · ছাত্রের নাম · বিভাগ ও জামাত | labels the other emails already use (D2-4) |

Shown again, not new: on `/apply/success` the button "আবেদনপত্র ডাউনলোড করুন" and the sentence "আবেদনপত্রের কপি আপনার ইমেইলে পাঠানো হয়েছে; প্রিন্ট করে ভর্তি পরীক্ষার দিন সঙ্গে আনুন।", both approved in Phase 3 and hidden until now. All seven emails' words are the existing drafts in `messages.json` (still `"reviewed": false`; I-21 still open).

## Item 3 · Phase 5, staff admin (branch `phase-5/staff-admin`)

New file `content/admin.json` (every word of the admin built so far, `"reviewed": false`). All of it is new, proposed here; role names come from `messages.json` → `role_labels`, the department and class names from the database. Owner's terms kept: "ভর্তি পরীক্ষার নিবন্ধন", "নিবন্ধন".

| Where | Wording |
|---|---|
| Sign-in page | স্টাফ লগইন · ভর্তি পরীক্ষার নিবন্ধন পরিচালনার জন্য মাদরাসার স্টাফদের প্রবেশপথ। · ইমেইল · পাসওয়ার্ড · লগইন করুন · পাসওয়ার্ড ভুলে গেছেন? · মূল ওয়েবসাইটে ফিরুন |
| Sign-in messages | ইমেইল বা পাসওয়ার্ড সঠিক নয়। · যাচাই সম্পন্ন হয়নি। একটু অপেক্ষা করে আবার লগইন করুন। · এই অ্যাকাউন্টে অ্যাডমিনে প্রবেশের অনুমতি নেই। প্রয়োজনে সুপার অ্যাডমিনের সঙ্গে যোগাযোগ করুন। · নিরাপত্তার জন্য আপনাকে লগআউট করা হয়েছে। আবার লগইন করুন। · অনেকবার চেষ্টা করা হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন। · লগইন করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন। |
| Code page | অথেনটিকেটর কোড · আপনার ফোনের অথেনটিকেটর অ্যাপে দেখানো ৬ অঙ্কের কোডটি লিখুন। · ৬ অঙ্কের কোড · যাচাই করুন · কোডটি সঠিক নয়। অ্যাপে নতুন কোড দেখে আবার লিখুন। · অন্য অ্যাকাউন্টে লগইন করুন |
| Authenticator set-up | অথেনটিকেটর চালু করুন · the note, the three steps, the QR code's description, "কী (হাতে লেখার জন্য)", চালু করুন and the failure line: `content/admin.json` → `mfa_setup` |
| Forgot password | পাসওয়ার্ড রিসেট · its intro, লিংক পাঠান, the "sent" sentence (the same whether or not the address exists), লগইনে ফিরুন: `forgot` |
| Set password | পাসওয়ার্ড ঠিক করুন · its intro · নতুন পাসওয়ার্ড · পাসওয়ার্ডটি আবার লিখুন · the rule line · mismatch, weak and same-password messages · পাসওয়ার্ড সংরক্ষণ করুন · the expired-link message: `set_password` |
| Menu | অ্যাডমিন · ড্যাশবোর্ড · আবেদনসমূহ (with "{count}টি অপেক্ষমাণ" for screen readers) · বিভাগ অনুযায়ী আবেদন · পরীক্ষা ও ফলাফল · ইমেইল লগ · কার্যক্রমের ইতিহাস · ব্যবহারকারী · সেটিংস · মেনু খুলুন |
| Top bar | নিবন্ধন: খোলা / বন্ধ · ব্যবহারকারী মেনু · আমার অ্যাকাউন্ট · লগআউট |
| Dashboard | মোট আবেদন · তালিকা দেখুন · এখনও কোনো আবেদন আসেনি। |
| Every screen | সংরক্ষণ করুন · সংরক্ষণ হয়েছে। · বাতিল · বন্ধ করুন · the save-failed, required and too-long messages · অনুমতি নেই, its sentence and ড্যাশবোর্ডে ফিরুন · the error-page title, sentence and আবার চেষ্টা করুন: `common` |
| Users | `users`: the titles, column names, সক্রিয়/নিষ্ক্রিয়, আপনি, the invitation dialog and its sentence, the three role descriptions, the action buttons, the remove confirmation ("{name} আর অ্যাডমিনে প্রবেশ করতে পারবেন না। তাঁর আগের কাজের ইতিহাস থেকে যাবে।"), the disabled note and the last-super-admin message |
| Settings | `settings`: the section titles and hints, the registration switch with its two state lines and the two confirmations (D3-9), the closed message and phone fields, the session, the exam defaults, departments and classes (buttons, hidden label, delete confirmation, in-use and duplicate messages, "{count}টি আবেদন"), the MFA rule switch with its warning |
| My account | `account`: পরিচয় · নাম · ইমেইল · ভূমিকা · পাসওয়ার্ড বদলান · অথেনটিকেটর · চালু আছে / চালু নেই · অথেনটিকেটর চালু করুন · নতুন ফোনে সরান · its sentence · the confirmations |
| Supabase's invitation email (docs/08 → step 17.2) | Subject "মারকাযু ফয়জিল কুরআন: অ্যাডমিনে যোগ দেওয়ার আমন্ত্রণ"; body "আসসালামু আলাইকুম। মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা-র ভর্তি অ্যাডমিনে আপনাকে যুক্ত করা হয়েছে। নিচের লিংকে গিয়ে একটি পাসওয়ার্ড ঠিক করুন, তারপর ফোনে অথেনটিকেটর চালু করুন।"; link "পাসওয়ার্ড ঠিক করুন"; "লিংকটি একবারই ব্যবহার করা যাবে। মেয়াদ শেষ হলে সুপার অ্যাডমিনকে আবার আমন্ত্রণ পাঠাতে বলুন।" |
| Supabase's reset email (step 17.2) | Subject "মারকাযু ফয়জিল কুরআন: পাসওয়ার্ড বদলানোর লিংক"; body "আসসালামু আলাইকুম। আপনার অ্যাডমিন অ্যাকাউন্টের পাসওয়ার্ড বদলানোর অনুরোধ পাওয়া গেছে। নিচের লিংকে গিয়ে নতুন পাসওয়ার্ড দিন।"; link "নতুন পাসওয়ার্ড দিন"; "লিংকটি একবারই ব্যবহার করা যাবে। আপনি অনুরোধ না করে থাকলে এই ইমেইলটি উপেক্ষা করুন।" |

The queue addition (the parts above the form hide when the server answers "closed") adds no words.

## Item 4 · Phase 6, applications (branch `phase-6/applications`)

New sections appended to `content/admin.json` (`"reviewed": false`). The department and class names come from the database, the WhatsApp messages from `messages.json` (unchanged), the status words from the existing status labels. Owner's terms kept: "নিবন্ধন", never "রেজিস্ট্রেশন".

| Where | Wording |
|---|---|
| List tabs (`applications.tabs`) | সব · অপেক্ষমাণ · তারিখ নির্ধারিত · উত্তীর্ণ · অনুত্তীর্ণ · অনুপস্থিত · ভর্তি সম্পন্ন · বাতিল (docs/02's words), with "অবস্থা অনুযায়ী আবেদন" for screen readers |
| Search and filters | খুঁজুন · "নিবন্ধন নং, ছাত্রের নাম, মোবাইল বা ইমেইল" · ফিল্টার · বিভাগ · জামাত · ছাত্রের ধরন · আবাসন · আবেদনের তারিখ: থেকে · আবেদনের তারিখ: পর্যন্ত · পরীক্ষার তারিখ · ফলাফল (প্রকাশিত / প্রকাশিত নয়) · সব · ফিল্টার মুছুন |
| Table columns | নিবন্ধন নং · ছাত্রের নাম · বিভাগ ও জামাত · মোবাইল · আবেদনের তারিখ · পরীক্ষার তারিখ · অবস্থা · কাজ |
| Selection | "{name} নির্বাচন করুন" · এই পাতার সব নির্বাচন করুন · ফিল্টারের সব {count}টি নির্বাচন করুন · ফিল্টারের সব {count}টি নির্বাচিত। · {count}টি নির্বাচিত · নির্বাচন মুছুন |
| Row actions | ইমেইল · মেসেজ · বিস্তারিত · "{name}-এর বিস্তারিত" (also "ইমেইল: {name}", "মেসেজ: {name}" as the icon buttons' names) |
| Bulk bar and export | পরীক্ষার তারিখ দিয়ে ইমেইল পাঠান · CSV এক্সপোর্ট · নির্বাচিত {count}টি এক্সপোর্ট করুন · ফিল্টারের সব {count}টি এক্সপোর্ট করুন · {count}টি আবেদন এক্সপোর্ট করা হয়েছে। · একবারে সর্বোচ্চ ৫০০০টি আবেদন এক্সপোর্ট করা যায়। ফিল্টার দিয়ে তালিকা ছোট করুন। |
| Empty and pages | এখনও কোনো আবেদন আসেনি। · এই ফিল্টারে কোনো আবেদন নেই। · {total}টির মধ্যে {from}–{to} · প্রতি পাতায় · আগের পাতা · পরের পাতা · পাতা {page} / {pages} · পাতা বদলান |
| Schedule dialog (`schedule`) | title as the bulk button · পরীক্ষার তারিখ · সময় · স্থান · বিশেষ নির্দেশনা ("ইমেইলে আলাদা করে দেখানো হবে।") · {count}টি আবেদনে তারিখ দেওয়া হবে ও ইমেইল যাবে। · "{count}টি আবেদন অপেক্ষমাণ বা তারিখ নির্ধারিত অবস্থায় নেই; সেগুলো বাদ যাবে।" · ইমেইলের নমুনা (with "তালিকার প্রথম আবেদনের জন্য। বাকিগুলোতে প্রত্যেকের নিজের তথ্য যাবে।") · তারিখ দিন ও ইমেইল পাঠান · আজ বা পরের কোনো তারিখ দিন। · সময় দিন। · স্থান লিখুন। |
| Schedule progress and summary | সম্পন্ন হওয়া পর্যন্ত এই পাতাটি খোলা রাখুন। · অগ্রগতি · {total}টির মধ্যে {done}টি সম্পন্ন · "ইমেইল সার্ভারের সীমার জন্য অল্প অপেক্ষা করা হচ্ছে, তারপর বাকিগুলো যাবে।" · সম্পন্ন হয়েছে · ইমেইল পাঠানো হয়েছে: {count}টি · ইমেইল পাঠানো যায়নি: {count}টি · বাদ পড়েছে: {count}টি · ইমেইল চালু না থাকায় পাঠানো হয়নি: {count}টি · "মাঝপথে সংযোগ বিচ্ছিন্ন হয়েছে। বাকিগুলোর জন্য আবার চেষ্টা করুন।" · ব্যর্থগুলো আবার চেষ্টা করুন · নির্বাচিত আবেদনগুলোর কোনোটিতে তারিখ দেওয়া যাবে না। |
| Profile (`application`) | তালিকায় ফিরুন · নিবন্ধন নং · আবেদনের তারিখ · ছবি নেই · পরবর্তী কাজ · এই অবস্থায় এখানে করার মতো কোনো কাজ নেই। · পরীক্ষার তারিখ দিন · তারিখ বদলান · কাগজপত্র ও যোগাযোগ · আবেদনপত্র PDF · ফলাফল পত্র PDF · WhatsApp মেসেজ · অন্য বার্তা বেছে নিন · ভর্তি পরীক্ষা · পরীক্ষার তারিখ ও সময় · পরীক্ষার স্থান · তারিখের ইমেইল (পাঠানো হয়েছে / পাঠানো হয়নি) · পূর্ণমান · পরীক্ষক · ফলাফল প্রকাশ · ভর্তির শেষ তারিখ · বাতিলের কারণ |
| Restore | পুনর্বহাল করুন · আবেদনটি পুনর্বহাল করবেন? · "আবেদনটি আবার অপেক্ষমাণ তালিকায় যাবে; পরে নতুন করে পরীক্ষার তারিখ দিতে হবে।" · আবেদনটি পুনর্বহাল করা হয়েছে। · "এই ছাত্রের নামে এই সেশনে আরেকটি চালু আবেদন আছে, তাই পুনর্বহাল করা যায়নি।" · "এই অবস্থায় কাজটি করা যায় না। পাতাটি আবার লোড করে দেখুন।" |
| Cancel | আবেদন বাতিল করুন · বাতিলের কারণ · "কারণটি অভিভাবকের ইমেইলে জানানো হবে।" · বাতিল করুন · বাতিলের কারণ লিখুন। · আবেদনটি বাতিল করা হয়েছে। |
| Delete | মুছে ফেলুন · আবেদনটি চিরতরে মুছে ফেলবেন? · "আবেদনের সব তথ্য ও ছবি মুছে যাবে, ফেরত আনা যাবে না। কার্যক্রমের ইতিহাসে শুধু নিবন্ধন নম্বরটি থাকবে। নিশ্চিত করতে নিবন্ধন নম্বরটি লিখুন: {reg_no}" · নিবন্ধন নম্বর মেলেনি। · আবেদনটি মুছে ফেলা হয়েছে। |
| Office note | অফিস নোট · "শুধু স্টাফরা দেখেন; পরিবারকে দেখানো হয় না।" · নোট সংরক্ষণ হয়েছে। · কোনো নোট নেই। |
| Email again | ইমেইল আবার পাঠান · কোন ইমেইল পাঠাবেন? · প্রাপক: {email} · পাঠান · ইমেইল পাঠানো হয়েছে। · "ইমেইল পাঠানো যায়নি। কারণ ইমেইল লগে দেখুন।" · "ইমেইল এখনও চালু হয়নি, তাই পাঠানো হয়নি।" |
| History | ইতিহাস · এখনও কোনো কার্যক্রম নেই। · ইমেইল: {kind} · স্বয়ংক্রিয় |
| History entries (`audit_actions`) | আবেদন জমা হয়েছে · অবস্থা বদলেছে: {from} থেকে {to} · পরীক্ষার তারিখ দেওয়া হয়েছে · ফলাফল সংরক্ষণ করা হয়েছে · ফলাফল প্রকাশ করা হয়েছে · অফিস নোট বদলানো হয়েছে · আবেদন মুছে ফেলা হয়েছে · আবেদন দেখা হয়েছে · তালিকা দেখা হয়েছে · CSV এক্সপোর্ট করা হয়েছে · ইমেইল পাঠানো হয়েছে · WhatsApp মেসেজ খোলা হয়েছে · PDF খোলা হয়েছে |
| Email kinds (`email_kinds`) | আবেদন গ্রহণ · পরীক্ষার তারিখ · অনুপস্থিত, নিবন্ধন বাতিল · ফলাফল: উত্তীর্ণ · ফলাফল: অনুত্তীর্ণ · ভর্তি সম্পন্ন · আবেদন বাতিল |
| Email states (`email_status`) | পাঠানো হয়েছে · ব্যর্থ · পাঠানো হয়নি |
| Email log (`emails`) | ইমেইল লগ · columns তারিখ ও সময় · প্রাপক · ধরন · অবস্থা · কারণ · পাঠিয়েছেন · আবেদন · filters ধরন · অবস্থা · সব · দেখান · এখনও কোনো ইমেইল পাঠানো হয়নি। · এই ফিল্টারে কোনো ইমেইল নেই। · আবার পাঠান ("{reg_no}-এর ইমেইল আবার পাঠান") · স্বয়ংক্রিয় · মুছে ফেলা আবেদন |
| CSV headers (`csv`, besides the form's own labels) | নিবন্ধন নং · আবেদনের তারিখ · সেশন · অবস্থা · পরীক্ষার তারিখ ও সময় · পরীক্ষার স্থান · পূর্ণমান · ফলাফল প্রকাশের তারিখ · ভর্তির শেষ তারিখ · বাতিলের কারণ |

## Item 5 · Phase 7, exam day, results, /status, dashboard, audit log (branch `phase-7/results`)

New sections in `content/admin.json` (`exams`, `results`, `enrol`, `audit`, additions to `dashboard` and `audit_actions`) and a new file `content/pages/status.json`, all `"reviewed": false`. Status names come from `messages.json` (unchanged); the "mobile" and Turnstile errors on /status reuse `form.json`'s approved words; the five step names are docs/02's own. Owner's terms kept: "নিবন্ধন", never "রেজিস্ট্রেশন".

| Where | Wording |
|---|---|
| Exam day (`exams`) | পরীক্ষা ও ফলাফল · পরীক্ষার তারিখ · "{date} · {total}জন" · দেখান · "এখনও কোনো পরীক্ষার তারিখ দেওয়া হয়নি। আবেদনের তালিকা থেকে তারিখ দিন।" · আবেদনের তালিকায় যান · "{total}জন: {waiting}জনের ফলাফল বাকি, {done}জনের দেওয়া হয়েছে, {published}জনের প্রকাশিত" · এই তারিখে কেউ নেই। |
| Exam-day fields | ছাত্র · উপস্থিতি · প্রাপ্ত নম্বর · পূর্ণমান · ফলাফল · নির্ধারিত জামাত · ভর্তির শেষ তারিখ · মন্তব্য · উপস্থিত · অনুপস্থিত · উত্তীর্ণ · অনুত্তীর্ণ · বেছে নিন · জামাত নেই · সংরক্ষণ · সংরক্ষিত · প্রকাশিত · "{field}: {name}" (screen readers) |
| Mark absent | অনুপস্থিত চিহ্নিত করুন · "{name}-কে অনুপস্থিত চিহ্নিত করবেন?" · "অভিভাবকের কাছে নিবন্ধন বাতিলের ইমেইল যাবে। প্রয়োজনে পরে আবেদনটি পুনর্বহাল করা যায়।" · অনুপস্থিত চিহ্নিত করা হয়েছে। |
| Bulk on the exam day | এই তারিখের সব ফলাফল প্রকাশ করুন · "{count}টি ফলাফল প্রকাশ হবে; প্রত্যেক অভিভাবকের কাছে ফলাফল পত্রসহ ইমেইল যাবে। প্রকাশের পর এই পাতা থেকে ফলাফল আর বদলানো যাবে না।" · যারা আসেনি সবাইকে অনুপস্থিত চিহ্নিত করুন · "{count}জনকে অনুপস্থিত চিহ্নিত করা হবে; প্রত্যেকের অভিভাবকের কাছে নিবন্ধন বাতিলের ইমেইল যাবে।" · "প্রকাশের মতো কোনো ফলাফল নেই। আগে ফলাফল সংরক্ষণ করুন।" · ফলাফল বাকি এমন কেউ নেই। · শুরু করুন (progress and summary reuse Item 4's words) |
| Result messages (`results`) | ফলাফল সংরক্ষণ হয়েছে। · ফলাফল প্রকাশিত হয়ে গেছে, তাই বদলানো যাবে না। · পূর্ণমান সঠিক নয়। · প্রাপ্ত নম্বর ০ থেকে পূর্ণমানের মধ্যে হতে হবে। · উত্তীর্ণ না অনুত্তীর্ণ, বেছে নিন। · আজ বা পরের কোনো তারিখ দিন। |
| Enrolment (`enrol`) | ভর্তি নিশ্চিত করুন · "দাখেলা নং ও রশিদ নং লিখুন। অবস্থা হবে "ভর্তি সম্পন্ন"।" · দাখেলা নং · রশিদ ও বহি নং (the form's own label) · অভিভাবককে ইমেইলে জানান · দাখেলা নং লিখুন। · ভর্তি সম্পন্ন হয়েছে। |
| Dashboard (`dashboard`) | সেশন · দেখান · বিভাগভিত্তিক আবেদন · "{count}টি · {percent}%" · আবেদনের অবস্থা · the nine tiles as docs/02 names them · "গত সপ্তাহের চেয়ে {count}টি বেশি / কম" · গত সপ্তাহের সমান · চার্ট ও পরিসংখ্যান (screen readers) · টেবিল আকারে দেখুন · চার্ট আকারে দেখুন · the five chart titles as docs/02 names them · সব দেখুন · শেষ ১২ সপ্তাহ দেখুন |
| Chart series and columns | আবেদন · পরীক্ষা দিয়েছে · উত্তীর্ণ · অনুত্তীর্ণ · অনুপস্থিত · তারিখ নির্ধারিত · ভর্তি সম্পন্ন · সপ্তাহ (শনিবার থেকে) · সংখ্যা · বিভাগ · বিভাগ (অঞ্চল) · অবস্থা · ধাপ · প্রথম ধাপের তুলনায় · শতাংশ |
| Dashboard lists | আজকের পরীক্ষা · আজ কোনো পরীক্ষা নেই। · "আজ {total}জনের পরীক্ষা; {waiting}জনের ফলাফল এখনও দেওয়া হয়নি।" · পরীক্ষার পাতায় যান (also on the profile) · সাম্প্রতিক কার্যক্রম · এখনও কোনো কার্যক্রম নেই। · সব কার্যক্রম দেখুন · সাম্প্রতিক আবেদন |
| Audit log (`audit`) | কার্যক্রমের ইতিহাস · তারিখ ও সময় · ব্যক্তি · কাজ · আবেদন · বিস্তারিত · থেকে · পর্যন্ত · সব · দেখান · ফিল্টার মুছুন · এখনও কোনো কার্যক্রম নেই। · এই ফিল্টারে কোনো কার্যক্রম নেই। · স্বয়ংক্রিয় · মুছে ফেলা আবেদন · "এই ইতিহাস শুধু যোগ হয়; কিছুই মোছা বা বদলানো যায় না।" |
| Audit details (`audit.detail`) | "নম্বর: {marks} / {total}" · "ব্যবহারকারী: {name}" · "{name}: {from} থেকে {to}" · "মোট {count}টি" · "{kind} · {status}" |
| More audit actions (`audit_actions`) | কার্যক্রমের ইতিহাস দেখা হয়েছে · লগইন · লগআউট · অথেনটিকেটর চালু করা হয়েছে · অথেনটিকেটর সরানো হয়েছে · পাসওয়ার্ড বদলানো হয়েছে · ব্যবহারকারীকে আমন্ত্রণ পাঠানো হয়েছে · ব্যবহারকারী যোগ হয়েছে · ব্যবহারকারী মুছে ফেলা হয়েছে · ব্যবহারকারীর নাম বদলেছে · ব্যবহারকারী সক্রিয় করা হয়েছে · ব্যবহারকারী নিষ্ক্রিয় করা হয়েছে · ভূমিকা বদলেছে · সেটিংস বদলেছে |
| /status (`pages/status.json`) | আবেদনের অবস্থা · "নিবন্ধন নম্বর এবং আবেদনে দেওয়া মোবাইল বা WhatsApp নম্বর লিখে আপনার আবেদনের অবস্থা দেখুন।" · নিবন্ধন নম্বর · "যেমন: MFQ-26-0001। নম্বরটি আবেদনের পর ইমেইলে পাঠানো হয়েছে।" · "সঠিক নিবন্ধন নম্বর লিখুন, যেমন MFQ-26-0001" · মোবাইল বা WhatsApp নম্বর · আবেদনে যে নম্বর দিয়েছিলেন · অবস্থা দেখুন · খোঁজা হচ্ছে |
| /status messages | "এই নিবন্ধন নম্বর ও মোবাইল নম্বর মিলিয়ে কোনো আবেদন পাওয়া যায়নি। নম্বর দুটি আবার দেখে লিখুন।" · "এই মুহূর্তে অবস্থা দেখা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন" · "কোনো প্রশ্ন থাকলে মাদরাসার অফিসে ফোন করুন:" |
| /status answer | বর্তমান অবস্থা · বিভাগ ও জামাত · আবেদনের তারিখ · পরীক্ষার তারিখ ও সময় · পরীক্ষার স্থান · প্রাপ্ত নম্বর · নির্ধারিত জামাত · ভর্তির শেষ তারিখ · দাখেলা নং · বাতিলের কারণ · ফলাফল পত্র ডাউনলোড করুন · আরেকটি আবেদন দেখুন (the application PDF button reuses "আবেদনপত্র ডাউনলোড করুন") |
| /status steps | ভর্তির ধাপ · the five steps (docs/02) · সম্পন্ন · এখন এই ধাপে · বাকি · এখানে থেমেছে · প্রযোজ্য নয় |
| /status notes (one per status) | pending: "পরীক্ষার তারিখ ঠিক হলে ইমেইলে জানানো হবে।" · scheduled: the /apply step's own sentence "প্রিন্ট করা আবেদনপত্র নিয়ে নির্ধারিত দিনে উপস্থিত হোন। অনুপস্থিত থাকলে নিবন্ধন বাতিল হবে।" · exam done: "ভর্তি পরীক্ষা হয়ে গেছে। ফলাফল প্রকাশ হলে ইমেইলে জানানো হবে।" · passed: "ভর্তির শেষ তারিখের মধ্যে ফলাফল পত্র নিয়ে মাদরাসায় এসে ভর্তি সম্পন্ন করুন।" · failed: "বিস্তারিত জানতে মাদরাসার অফিসে যোগাযোগ করুন।" · absent: "ভর্তি পরীক্ষায় অনুপস্থিত থাকায় নিবন্ধন বাতিল হয়েছে। প্রয়োজনে মাদরাসার অফিসে যোগাযোগ করুন।" · admitted: "ভর্তি সম্পন্ন হয়েছে।" · cancelled: "আবেদনটি বাতিল করা হয়েছে। প্রয়োজনে মাদরাসার অফিসে যোগাযোগ করুন।" |
| Success page | "আবেদনের অবস্থা দেখুন" now shown (form.json → `success.status_link`, written earlier) |

## Item 6 · The multi-page site (branch `site/pages`)

New file set `content/site/{bn,en,ar}.json` and `content/site/data.json`, all `"reviewed": false`. Page names, section labels and titles of the existing sections, and the apply button are the old site's or earlier approved words, unchanged; page titles are "{menu name} | {the home title's name}" (no new words). Words in [square brackets] are **sample slots**: they say what will stand there; their sections show the "নমুনা" mark and are not built on Production (docs/plans/site-pages.md §6). Owner's terms kept: "নিবন্ধন", "ভর্তি পরীক্ষার নিবন্ধন"; never "রেজিস্ট্রেশন". The Bengali admission steps are /apply's existing words; English and Arabic translate them.

| Where | Bengali | English | Arabic |
|---|---|---|---|
| Breadcrumb (screen readers) | আপনি এখানে | You are here | أنت هنا |
| Sample mark: chip | নমুনা | Sample | نموذج |
| Sample mark: line | মাদরাসার কাছ থেকে আসল তথ্য পেলে এই অংশ পূরণ হবে। | This part will be filled in once the madrasa supplies the real information. | سيُستكمل هذا الجزء عندما يزوّدنا المركز بالمعلومات الحقيقية. |
| about: description (search, share) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এর পরিচিতি: নেতৃত্ব, শিক্ষাদর্শন ও প্রতিষ্ঠাতার কথা। | About Markazu Faizil Quran Al-Islami Dhaka (MFQI): our leadership, educational philosophy and founder. | نبذة عن مركز فيض القرآن الإسلامي دكا (MFQI): القيادة، والمنهج التربوي، والمؤسس. |
| about: intro line under the H1 | মাদরাসার পরিচয়, নেতৃত্ব, শিক্ষাদর্শন ও প্রতিষ্ঠাতার কথা। | Who we are: our leadership, our educational philosophy and our founder. | من نحن: القيادة، والمنهج التربوي، والمؤسس. |
| about: home glimpse button | আরও জানুন | Learn More | اعرف المزيد |
| departments: description (search, share) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এর বিভাগসমূহ এবং কেন্দ্রীয় বোর্ড পরীক্ষার ফলাফল। | The departments of Markazu Faizil Quran Al-Islami Dhaka (MFQI) and its results in the central board examinations. | أقسام مركز فيض القرآن الإسلامي دكا (MFQI) ونتائجه في الامتحانات المركزية. |
| departments: intro line under the H1 | মাদরাসার বিভাগসমূহ এবং কেন্দ্রীয় বোর্ড পরীক্ষার ফলাফল। | Our departments and our results in the central board examinations. | أقسام المركز ونتائجه في الامتحانات المركزية. |
| departments: home glimpse button | সব বিভাগ ও ফলাফল দেখুন | See All Departments & Results | عرض جميع الأقسام والنتائج |
| achievements: description (search, share) | আন্তর্জাতিক ও জাতীয় কুরআন প্রতিযোগিতায় মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এর ছাত্রদের অর্জন। | The achievements of the students of Markazu Faizil Quran Al-Islami Dhaka (MFQI) in international and national Quran competitions. | إنجازات طلاب مركز فيض القرآن الإسلامي دكا (MFQI) في مسابقات القرآن الكريم الدولية والوطنية. |
| achievements: intro line under the H1 | আন্তর্জাতিক ও জাতীয় প্রতিযোগিতায় মাদরাসার ছাত্রদের অর্জন। | The achievements of our students in international and national competitions. | إنجازات طلاب المركز في المسابقات الدولية والوطنية. |
| achievements: home glimpse button | সব অর্জন দেখুন | See All Achievements | عرض جميع الإنجازات |
| media: description (search, share) | গণমাধ্যমে মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI), আল ফায়েজ মিডিয়ার ইউটিউব ভিডিও ও তেলাওয়াত। | Markazu Faizil Quran Al-Islami Dhaka (MFQI) in the national media, with Al Fayez Media's YouTube videos and recitations. | مركز فيض القرآن الإسلامي دكا (MFQI) في وسائل الإعلام، مع فيديوهات وتلاوات الفايز ميديا على يوتيوب. |
| media: intro line under the H1 | গণমাধ্যমে মাদরাসা, ইউটিউব ভিডিও ও তেলাওয়াত। | The madrasa in the media, and our YouTube videos and recitations. | المركز في وسائل الإعلام، ومقاطع الفيديو والتلاوات على يوتيوب. |
| media: home glimpse button | সব ভিডিও দেখুন | See All Videos | عرض جميع الفيديوهات |
| gallery: description (search, share) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এর মাদরাসা ও অনুষ্ঠানের ছবি। | Photos of Markazu Faizil Quran Al-Islami Dhaka (MFQI) and its events. | صور مركز فيض القرآن الإسلامي دكا (MFQI) وفعالياته. |
| gallery: intro line under the H1 | মাদরাসা ও বিভিন্ন অনুষ্ঠানের ছবি। | Photos of the madrasa and its events. | صور المركز وفعالياته. |
| gallery: home glimpse button | সব ছবি দেখুন | See All Photos | عرض جميع الصور |
| admission: description (search, share) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এ ভর্তির নিয়ম, কাগজপত্র, সিলেবাস, ভর্তির ধাপ ও সাধারণ প্রশ্নোত্তর। | Admission to Markazu Faizil Quran Al-Islami Dhaka (MFQI): rules, documents, syllabus, steps and parents' questions. | القبول في مركز فيض القرآن الإسلامي دكا (MFQI): الشروط، والوثائق، والمنهج، والخطوات، وأسئلة أولياء الأمور. |
| admission: intro line under the H1 | ভর্তির নিয়ম, প্রয়োজনীয় কাগজপত্র, সিলেবাস ও ভর্তির ধাপ। | Admission rules, required documents, the syllabus and the admission steps. | شروط القبول، والوثائق المطلوبة، والمنهج، وخطوات القبول. |
| admission: home glimpse button | ভর্তির বিস্তারিত | Admission Details | تفاصيل القبول |
| contact: description (search, share) | মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা (MFQI)-এর ঠিকানা, ফোন, ইমেইল ও মানচিত্র। | Address, phones, email and map of Markazu Faizil Quran Al-Islami Dhaka (MFQI). | عنوان مركز فيض القرآن الإسلامي دكا (MFQI) وهواتفه وبريده الإلكتروني وخريطته. |
| contact: intro line under the H1 | ঠিকানা, ফোন, ইমেইল ও মানচিত্র; সরাসরি বার্তা পাঠান। | Address, phones, email and map; send us a message. | العنوان والهاتف والبريد الإلكتروني والخريطة؛ أرسل لنا رسالة. |
| contact: home glimpse button | যোগাযোগের সব তথ্য | All Contact Details | جميع بيانات التواصل |
| history: title | ইতিহাস ও পথচলা | History and Journey | التاريخ والمسيرة |
| history: intro | মাদরাসার প্রতিষ্ঠা থেকে আজ পর্যন্ত গুরুত্বপূর্ণ ধাপগুলো এখানে সাল অনুযায়ী থাকবে। | The key steps from the madrasa's founding to today will be listed here by year. | ستُعرض هنا المراحل المهمة منذ تأسيس المركز حتى اليوم، مرتبة حسب السنة. |
| history: rows (sample) | [সাল]: [এই বছরের ঘটনা, যেমন নতুন বিভাগ বা নতুন ভবন] | [Year]: [What happened that year, such as a new department or a new building] | [السنة]: [حدث تلك السنة، مثل افتتاح قسم جديد أو مبنى جديد] |
| teachers: title | শিক্ষকমণ্ডলী | Our Teachers | هيئة التدريس |
| teachers: intro | মাদরাসার শিক্ষকদের নাম, দায়িত্ব ও যোগ্যতা এখানে থাকবে। | The names, roles and qualifications of the madrasa's teachers will be listed here. | ستُعرض هنا أسماء أساتذة المركز ومهامهم ومؤهلاتهم. |
| teachers: cards (sample) | [শিক্ষকের নাম] / [পদবি ও বিভাগ] / [শিক্ষাগত যোগ্যতা, এক লাইনে] | [Teacher's name] / [Post and department] / [Qualification, in one line] | [اسم الأستاذ] / [المنصب والقسم] / [المؤهل العلمي في سطر واحد] |
| campus: title | ক্যাম্পাস ও সুযোগ-সুবিধা | Campus and Facilities | المقر والمرافق |
| campus: intro | মাদরাসার ভবন ও সুযোগ-সুবিধার বিবরণ এখানে থাকবে। | A description of the madrasa's building and facilities will be given here. | سيُعرض هنا وصف لمبنى المركز ومرافقه. |
| campus: cards (sample) | [সুবিধার নাম] / [দু-এক লাইনে বিবরণ] | [Name of the facility] / [A line or two describing it] | [اسم المرفق] / [وصف في سطر أو سطرين] |
| department_details: title | বিভাগের বিস্তারিত | Each Department in Detail | تفاصيل الأقسام |
| department_details: intro | প্রতিটি বিভাগের পাঠ্যক্রম, মেয়াদ ও ভর্তির যোগ্যতা এখানে থাকবে। | The curriculum, length of study and admission requirements of each department will be given here. | سيُعرض هنا منهج كل قسم ومدة الدراسة فيه وشروط القبول. |
| department_details: rows (sample) | পাঠ্যক্রম: [বিষয়গুলো] · মেয়াদ: [কত বছর] · ভর্তির যোগ্যতা: [বয়স বা পূর্বযোগ্যতা] · জামাত: [জামাতগুলোর নাম] | Curriculum: [Subjects] · Length of study: [Number of years] · Admission requirements: [Age or prior study] · Classes: [Names of the classes] | المنهج: [المواد] · مدة الدراسة: [عدد السنوات] · شروط القبول: [العمر أو الدراسة السابقة] · الصفوف: [أسماء الصفوف] |
| routine: title | দৈনন্দিন রুটিন | Daily Routine | الجدول اليومي |
| routine: intro | একজন ছাত্রের সাধারণ দিনের সময়সূচি এখানে থাকবে। | A student's ordinary day, hour by hour, will be shown here. | سيُعرض هنا البرنامج اليومي المعتاد للطالب. |
| routine: columns | সময় · কাজ | Time · Activity | الوقت · النشاط |
| routine: rows (sample) | [সময়]: [কাজের নাম] | [Time]: [Activity] | [الوقت]: [النشاط] |
| years: title | বছরে বছরে সাফল্য | Achievements Year by Year | الإنجازات عاماً بعد عام |
| years: intro | আন্তর্জাতিক ও জাতীয় সব অর্জন, সাল অনুযায়ী। | All international and national achievements, by year. | جميع الإنجازات الدولية والوطنية مرتبة حسب السنة. |
| years: group without a year | সাল উল্লেখ নেই | Year not stated | السنة غير مذكورة |
| notices: title | সংবাদ ও নোটিশ | News and Notices | الأخبار والإعلانات |
| notices: intro | মাদরাসার সংবাদ, নোটিশ ও ঘোষণা তারিখসহ এখানে থাকবে। | The madrasa's news, notices and announcements will be listed here with their dates. | ستُعرض هنا أخبار المركز وإعلاناته مع تواريخها. |
| notices: cards (sample) | [তারিখ] / [নোটিশের শিরোনাম] / [এক-দুই লাইনের বিবরণ] | [Date] / [Title of the notice] / [A line or two about it] | [التاريخ] / [عنوان الإعلان] / [سطر أو سطران عنه] |
| albums: title | অ্যালবাম | Albums | الألبومات |
| albums: intro | অনুষ্ঠান অনুযায়ী ছবির অ্যালবাম এখানে থাকবে। | Photo albums, one for each event, will be shown here. | ستُعرض هنا ألبومات الصور حسب الفعاليات. |
| albums: cards (sample) | [অ্যালবামের নাম] / [অনুষ্ঠানের তারিখ] / [ছবির সংখ্যা] | [Album name] / [Date of the event] / [Number of photos] | [اسم الألبوم] / [تاريخ الفعالية] / [عدد الصور] |
| calendar: title | ভর্তি ক্যালেন্ডার | Admission Calendar | تقويم القبول |
| calendar: intro | এ বছরের ভর্তির গুরুত্বপূর্ণ তারিখগুলো এখানে থাকবে। | This year's key admission dates will be listed here. | ستُعرض هنا مواعيد القبول المهمة لهذا العام. |
| calendar: rows (sample) | নিবন্ধন শুরু: [তারিখ] · নিবন্ধনের শেষ দিন: [তারিখ] · ভর্তি পরীক্ষা: [তারিখ] · ফলাফল প্রকাশ: [তারিখ] · ক্লাস শুরু: [তারিখ] | Registration opens: [Date] · Last day of registration: [Date] · Admission exam: [Date] · Results published: [Date] · Classes begin: [Date] | بدء التسجيل: [التاريخ] · آخر يوم للتسجيل: [التاريخ] · امتحان القبول: [التاريخ] · إعلان النتائج: [التاريخ] · بدء الدراسة: [التاريخ] |
| residential: title | আবাসিক সুবিধা | Residential Facilities | السكن الداخلي |
| residential: intro | আবাসিক ছাত্রদের থাকা, খাওয়া ও দেখাশোনার ব্যবস্থা এখানে থাকবে। | How resident students are housed, fed and looked after will be described here. | سيُعرض هنا نظام السكن والطعام والرعاية للطلاب المقيمين. |
| residential: cards (sample) | [থাকার ব্যবস্থা] / [দু-এক লাইনে বিবরণ] · [খাবারের ব্যবস্থা] / [দু-এক লাইনে বিবরণ] · [তত্ত্বাবধান] / [দু-এক লাইনে বিবরণ] | [Accommodation] / [A line or two describing it] · [Meals] / [A line or two describing it] · [Supervision] / [A line or two describing it] | [السكن] / [وصف في سطر أو سطرين] · [الطعام] / [وصف في سطر أو سطرين] · [الإشراف] / [وصف في سطر أو سطرين] |
| office_hours: title | অফিস সময় | Office Hours | مواعيد المكتب |
| office_hours: intro | মাদরাসার অফিস কখন খোলা থাকে, তা এখানে থাকবে। | When the madrasa's office is open will be given here. | ستُعرض هنا أوقات عمل مكتب المركز. |
| office_hours: rows (sample) | খোলা: [দিনগুলো] · সময়: [শুরু] থেকে [শেষ] · বন্ধ: [ছুটির দিন] | Open: [Days] · Hours: [From] to [Until] · Closed: [Days off] | مفتوح: [الأيام] · الوقت: من [البداية] إلى [النهاية] · مغلق: [أيام العطلة] |
| Admission steps: title | ভর্তির ধাপসমূহ (pages/apply.json, existing) | Admission Steps | خطوات القبول |
| Admission step 1 | অনলাইনে আবেদন: ভর্তি ফরম পূরণ করে জমা দিন। সঙ্গে সঙ্গে নিবন্ধন নম্বর ও আবেদনপত্রের PDF ইমেইলে পাবেন। (existing) | Apply Online: Fill in and submit the admission form. You will receive your registration number and the application PDF by email right away. | التقديم عبر الإنترنت: املأ استمارة القبول وأرسلها، وستصلك فوراً رقم التسجيل ونسخة PDF من الطلب عبر البريد الإلكتروني. |
| Admission step 2 | পরীক্ষার তারিখ: কর্তৃপক্ষ ভর্তি পরীক্ষার তারিখ, সময় ও স্থান ইমেইলে জানাবে। (existing) | Exam Date: The madrasa will email you the date, time and venue of the admission exam. | موعد الامتحان: تُبلغكم الإدارة بموعد امتحان القبول ووقته ومكانه عبر البريد الإلكتروني. |
| Admission step 3 | ভর্তি পরীক্ষা: প্রিন্ট করা আবেদনপত্র নিয়ে নির্ধারিত দিনে উপস্থিত হোন। অনুপস্থিত থাকলে নিবন্ধন বাতিল হবে। (existing) | Admission Exam: Come on the set day with the printed application form. If the student is absent, the registration will be cancelled. | امتحان القبول: احضر في اليوم المحدد ومعك استمارة الطلب مطبوعة. يُلغى التسجيل في حال الغياب. |
| Admission step 4 | ফলাফল: ব্যক্তিগত ফলাফল পত্র PDF আকারে ইমেইলে পাঠানো হবে। (existing) | Result: Each student's result sheet will be sent by email as a PDF. | النتيجة: تُرسل ورقة النتيجة الخاصة بكل طالب بصيغة PDF عبر البريد الإلكتروني. |
| Admission step 5 | ভর্তি: উত্তীর্ণ হলে নির্ধারিত সময়ের মধ্যে ফলাফল পত্র নিয়ে মাদরাসায় এসে ভর্তি সম্পন্ন করুন। (existing) | Admission: If the student passes, come to the madrasa with the result sheet within the set time to complete the admission. | القبول: عند النجاح، احضر إلى المركز ومعك ورقة النتيجة خلال المدة المحددة لإتمام القبول. |
| Contact page, the map box button (D6-18) | মানচিত্র দেখুন | Show the map | عرض الخريطة |
