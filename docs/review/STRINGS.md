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
