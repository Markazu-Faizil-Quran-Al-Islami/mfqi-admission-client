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
