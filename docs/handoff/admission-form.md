# The paper admission form, typed out

Typed from `admission-form.png` on 2026-12-10. The photo is small, so a few characters may be misread: the madrasa checks the pledges against the paper (`10-OPEN-ITEMS.md`, I-12).

## Page 1

**Header band:** the logo (round emblem) · مركز فيض القرآن الإسلامي داكا · MARKAZU FAIZIL QURAN AL ISLAMI DHAKA · মারকাযু ফয়জিল কুরআন আল ইসলামী ঢাকা · ৬৭/১ হরিরামপুর, মিরপুর-১, ঢাকা-১২১৬। ০১৭৭৭৭৫৪০১১, ০১৬১২২২২০২৬

**Title:** ভর্তি ফরম | استمارة الالتحاق

**Boxes at the top** (filled by the office on paper):

| On paper | In this project |
|---|---|
| ফরম নম্বর (رقم الاستمارة) | Not kept: the registration number takes its place |
| রেজিস্ট্রেশন নং (رقم التسجيل) | `reg_no`, given automatically |
| দাখেলা নং | `admission_no`, entered at enrolment |
| তারিখ (التاريخ) | `created_at` |
| শিক্ষাবর্ষ (العام الدراسي) | `session_label`, from settings |
| নতুন (جديد) / পুরাতন (قديم) | `admission_type` |
| আবাসিক (مقيم) / অনাবাসিক (غير مقيم) | `residency` |
| পাসপোর্ট সাইজ রঙিন ছবি (الصورة) | `photo_path` |

**Statement** (Bengali, with the same in Arabic beside it): মাননীয় পরিচালক মহোদয়! … → `content/pledges.json` → `application_statement`. The Arabic version (إلى معالي المدير المحترم …) is not typed out: it could not be read reliably from the photo. If the madrasa wants it on the site, it supplies the text.

**ভর্তিচ্ছু শিক্ষার্থীর সংক্ষিপ্ত বিবরণ | بيانات الطالب**

| Label on paper | Arabic | Column |
|---|---|---|
| ছাত্রের নাম | اسم الطالب | `student_name` |
| পিতার নাম · পেশা | اسم الأب · المهنة | `father_name`, `father_occupation` |
| মাতার নাম · পেশা | اسم الأم · المهنة | `mother_name`, `mother_occupation` |
| জন্ম তারিখ | تاريخ الميلاد | `date_of_birth` |
| অভিভাবক/পিতা/মাতার মোবাইল নং | رقم الجوال | `guardian_mobile` |
| অভিভাবকের নাম · সম্পর্ক | اسم ولي الأمر · العلاقة | `guardian_name`, `guardian_relation` |
| স্থায়ী ঠিকানা | العنوان الدائم | `perm_*` (five parts online) |
| বর্তমান ঠিকানা | العنوان الحالي | `pres_*` (five parts online) |
| পূর্বের শিক্ষা প্রতিষ্ঠানের নাম ও ঠিকানা | اسم وعنوان المدرسة السابقة | `prev_institution`, `prev_institution_address` |
| যে জামাত পর্যন্ত পড়া হয়েছে | الصف الذي درس فيه | `last_class_studied` |
| যে জামাতে পড়তে ইচ্ছুক | الصف الذي يريد أن يدرس فيه | `class_level_id` |
| পূর্বের প্রতিষ্ঠানের বার্ষিক পরীক্ষার ফলাফল (নতুন) [শ্রেণী ও প্রাপ্তাঙ্ক] | نتائج الامتحانات السنوية في المدرسة السابقة | `last_exam_result` |
| বার্ষিক পরীক্ষার ফলাফল (পুরাতন) [শ্রেণী ও প্রাপ্তাঙ্ক] | نتائج الامتحانات السنوية | `last_exam_result` (one field online; the hint explains new vs old) |
| ফলাফল প্রদানকারী · স্বাক্ষর ও তারিখ | محرر النتائج · توقيع المحرر والتاريخ | Not online: `examined_by`, `examined_at` in the admin |
| তা'লিমী মুরব্বির নাম ও স্বাক্ষর | اسم مستشار التعليم والتوقيع | Not in version 1 |
| শিক্ষার্থীর স্বাক্ষর ও তারিখ | توقيع الطالب والتاريخ | Signature line on the printed PDF; online the pledge checkbox |
| অভিভাবকের স্বাক্ষর ও তারিখ | توقيع ولي الأمر والتاريخ | Signature line on the printed PDF; online the pledge checkbox |

Added online, not on paper (owner's brief): WhatsApp number, email, birth registration number, department, addresses in parts.

## Page 2

**অভিভাবক অঙ্গীকার নামা** — five points, ending "উল্লেখিত বক্তব্যের উপর কোন আপত্তি না থাকলে সম্মতিপূর্বক স্বাক্ষর করুন।" and the line "অভিভাবকের স্বাক্ষর ও তারিখ" → `content/pledges.json` → `guardian`.

**ছাত্র অঙ্গীকার নামা** — seven points and the line "শিক্ষার্থীর স্বাক্ষর ও তারিখ" → `content/pledges.json` → `student`.

**অফিস কর্তৃক পূরণীয়**

| Label on paper | In this project |
|---|---|
| ভর্তি পরীক্ষায় প্রাপ্ত নম্বর | `marks_obtained` (+ `total_marks`) |
| পরীক্ষকের মন্তব্য ও স্বাক্ষর | `examiner_remark`, `examined_by` |
| ভর্তি ফি · (কথায়) | Not in version 1 (D-10) |
| রশিদ ও বহি নং | `receipt_no` |
| জামাত · শ্রেণী | `assigned_class_id` |
| খোরাকী · মাসিক বেতন · আবাসন ফি | Not in version 1 (D-10) |
| "উপরোক্ত আবেদনের পরিপ্রেক্ষিতে আবেদনকারীকে তার উপযুক্ততা বিবেচনায় যথোপযুক্ত জামাতে দাখেলা দেওয়া হলো।" | Status `admitted`, `admission_no`, `admitted_at` |
| শিক্ষাসচিবের সীল, স্বাক্ষর ও তারিখ · শ্রেণীশিক্ষক/তা'লিমী মুরব্বির সীল, স্বাক্ষর ও তারিখ · মুহতামিম সাহেবের অনুমোদন (সীল, স্বাক্ষর ও তারিখসহ) | Signature lines on the printed result sheet |
