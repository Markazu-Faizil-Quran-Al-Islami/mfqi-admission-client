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
