# The madrasa's present online form: "ভর্তি পরীক্ষার নিবন্ধন ২০২৭"

Shown by the owner on 2026-12-13: the registration page the madrasa uses today (a Google Apps Script page). Recorded here as facts; the merged form of this project is described in `docs/02-SITE-STRUCTURE.md` and `content/form.json` (owner's decisions of 2026-12-13, Part A2).

## Sections

১ ভর্তির তথ্য · ২ ছাত্রের তথ্য · ৩ বর্তমান ঠিকানা · ৪ পড়াশোনার তথ্য

## Fields

| Section | Field | Kind | Required |
|---|---|---|---|
| ১ ভর্তির তথ্য | কোন বিভাগে ভর্তি হতে চায় | select | yes |
| ১ ভর্তির তথ্য | কোন জামাতে ভর্তি হতে চায় | select | shown and required only for the Kitab department |
| ২ ছাত্রের তথ্য | ছাত্রের নাম | text | yes |
| ২ ছাত্রের তথ্য | জন্ম তারিখ | date | yes |
| ২ ছাত্রের তথ্য | পিতার নাম | text | yes |
| ২ ছাত্রের তথ্য | অভিভাবকের মোবাইল নম্বর | tel | yes |
| ২ ছাত্রের তথ্য | মোবাইল নম্বর আবার লিখুন | tel | yes |
| ৩ বর্তমান ঠিকানা | বাসা/গ্রাম | text | yes |
| ৩ বর্তমান ঠিকানা | ডাকঘর (পোস্ট) | text | yes |
| ৩ বর্তমান ঠিকানা | থানা/উপজেলা | text | yes |
| ৩ বর্তমান ঠিকানা | জেলা | text | yes |
| ৪ পড়াশোনার তথ্য | বর্তমানে কী পড়ছে | text | no |
| ৪ পড়াশোনার তথ্য | বর্তমানে কোন মাদরাসায় পড়ছে | text | no |

## Departments and the classes of Kitab

Departments, in this order: নাজেরা, হিফজ সবকী, হিফজ শোনানী, প্রতিযোগিতা, কিতাব, ইফতা. The form's option labels carry the word "বিভাগ" (its script tests for "কিতাব বিভাগ"); the owner confirmed the names with it on 2026-12-13: নাজেরা বিভাগ, হিফজ সবকী বিভাগ, হিফজ শোনানী বিভাগ, প্রতিযোগিতা বিভাগ, কিতাব বিভাগ, ইফতা বিভাগ.

Classes, only for কিতাব বিভাগ, in this order: ইবতেদায়ী, মিজান, নাহবেমীর, হেদায়াতুন্নাহু, কাফিয়া, শরহে বেকায়া, জালালাইন, মেশকাত, তাকমীল, আদব.

## The mobile field

While typing:

- Bengali digits become Latin digits;
- everything that is not a digit is dropped;
- a leading 88 is cut;
- input stops at 11 digits;
- a counter beside the field shows the digits typed, in Bengali: ০/১১.

Messages, word for word:

| When | Message |
|---|---|
| Empty | মোবাইল নম্বর দিন |
| Does not start with 01 | ০১ দিয়ে শুরু হবে |
| Too short | আরও Xটি সংখ্যা বাকি (X in Bengali digits) |
| Third digit not 3 to 9 | অপারেটর কোড ভুল (০১৩–০১৯) |
| The second field differs | দুটো নম্বর মিলছে না |

## Checking

An empty required field says "এই ঘরটি পূরণ করুন". Fields are checked when the visitor leaves them (blur) and again on submit; on submit, focus goes to the first wrong field.
