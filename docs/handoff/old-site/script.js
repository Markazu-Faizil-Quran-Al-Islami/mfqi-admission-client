// ===== Verified World & National Competition Winners Dataset =====
const FLAGS = {
    saudi: "sa",
    dubai: "ae",
    iran: "ir",
    turkey: "tr",
    kuwait: "kw",
    malaysia: "my",
    uk: "gb",
    algeria: "dz",
    libya: "ly",
    egypt: "eg",
    bangladesh: "bd"
};
const flagImg = (country, cls = "flag-ic") => `<img src="images/flags/${FLAGS[country]}.svg" class="${cls}" alt="" />`;

const INTL_COUNTRIES = [{
        id: "saudi",
        label: "সৌদি আরব (মক্কা)"
    },
    {
        id: "dubai",
        label: "দুবাই (সংযুক্ত আরব আমিরাত)"
    },
    {
        id: "iran",
        label: "ইরান (তেহরান)"
    },
    {
        id: "turkey",
        label: "তুরস্ক"
    },
    {
        id: "kuwait",
        label: "কুয়েত"
    },
    {
        id: "malaysia",
        label: "মালয়েশিয়া (কুয়ালালামপুর)"
    },
    {
        id: "uk",
        label: "যুক্তরাজ্য (বোল্টন, ম্যানচেস্টার)"
    },
    {
        id: "algeria",
        label: "আলজেরিয়া"
    },
    {
        id: "libya",
        label: "লিবিয়া (বেনগাজি)"
    },
    {
        id: "egypt",
        label: "মিশর"
    }
];

const INTL_RANKS = [{
        id: 1,
        label: "🥇 ১ম স্থান — আন্তর্জাতিক বিশ্বজয়ী চ্যাম্পিয়ন"
    },
    {
        id: 3,
        label: "🥉 ৩য় স্থান — আন্তর্জাতিক প্রতিযোগিতা"
    },
    {
        id: 0,
        label: "⭐ আন্তর্জাতিক বিশেষ সম্মাননা ও প্রতিনিধিত্ব"
    }
];

const NAT_RANKS = [{
        id: 1,
        label: "🥇 ১ম স্থান — জাতীয় চ্যাম্পিয়ন"
    },
    {
        id: 2,
        label: "🥈 ২য় স্থান — জাতীয় রানার-আপ"
    },
    {
        id: 3,
        label: "🥉 ৩য় স্থান — জাতীয় প্রতিযোগিতা"
    }
];

const WINNERS = [
    // 1st Place — International (Every card 100% verified exact matching video or official poster!)
    {
        name: "হাফেজ ইহতিশামুল হক হিরা",
        country: "malaysia",
        countryTag: "মালয়েশিয়া",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "৬৬তম মালয়েশিয়া আন্তর্জাতিক কুরআন প্রতিযোগিতা (হিফজ গ্রুপ) — অক্টোবর ২০২৬",
        note: "কানাইঘাট, সিলেট (পিতা: আনওয়ারুল হক) · ৩৮ দেশের মধ্যে ৯৭ নম্বর পেয়ে যৌথ ১ম · পুরস্কার: ৪০,০০০ রিঙ্গিত, ট্রফি, ওমরাহ ও স্বর্ণের বার।",
        img: "images/yt-fID5jz8klvo.jpg",
        ytId: "fID5jz8klvo"
    },
    {
        name: "হাফেজ আনাস মাহফুজ",
        country: "kuwait",
        countryTag: "কুয়েত",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "১৩তম কুয়েত আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা (শিশু গ্রুপ) — নভেম্বর ২০২৪",
        note: "উলপুর, গোপালগঞ্জ (পিতা: মাওলানা মাহফুজ মুত্তালিব, বয়স ১২) · ৭৪ দেশের মধ্যে ১ম — ১৩ বছর পর বাংলাদেশের ঐতিহাসিক জয়।",
        img: "images/yt-BIui81AMG8I.jpg",
        ytId: "BIui81AMG8I"
    },
    {
        name: "হাফেজ মুয়াজ মাহমুদ",
        country: "turkey",
        countryTag: "তুরস্ক",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "৯ম তুরস্ক আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা — অক্টোবর ২০২৪",
        note: "বালিয়াবাজার, চাঁদপুর (পিতা: মোহাম্মদ আলী, বয়স ১৮) · ১২৩ দেশের মধ্যে ১ম · প্রেসিডেন্ট এরদোয়ানের হাত থেকে পুরস্কার ও ছাদখোলা বাসে সংবর্ধনা।",
        img: "images/yt-wQaxUpE_8dk.jpg",
        ytId: "wQaxUpE_8dk"
    },
    {
        name: "হাফেজ মুয়াজ মাহমুদ",
        country: "saudi",
        countryTag: "সৌদি আরব",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "৪৪তম বাদশাহ আব্দুল আজিজ আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা, মক্কা — আগস্ট ২০২৪",
        note: "মসজিদুল হারামে ১৫ পারা গ্রুপে ১ম · বায়তুল মোকাররম বাছাইয়ে ১ম ও ৪৬তম বেফাক মেধাতালিকা।",
        img: "images/yt-hRxgcDPtPig.jpg",
        ytId: "hRxgcDPtPig"
    },
    {
        name: "হাফেজ সালেহ আহমাদ তাকরিম",
        country: "dubai",
        countryTag: "দুবাই",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "২৬তম দুবাই আন্তর্জাতিক হিফজুল কুরআন অ্যাওয়ার্ড — এপ্রিল ২০২৩",
        note: "নাগরপুর, টাঙ্গাইল (পিতা: হাফেজ আব্দুর রহমান) · বিশ্বসেরা হয়ে ২.৫ লাখ দিরহাম (~৭১–৮০ লাখ টাকা) পুরস্কার অর্জন।",
        img: "images/yt-NMwLpfLOP3c.jpg",
        ytId: "NMwLpfLOP3c"
    },
    {
        name: "হাফেজ সালেহ আহমাদ তাকরিম",
        country: "iran",
        countryTag: "ইরান",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "৩৮তম ইরান আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা, তেহরান — মার্চ ২০২২",
        note: "মাত্র ১৩ বছর বয়সে ইরানে বিশ্বসেরা হয়ে আন্তর্জাতিক অঙ্গনে প্রথম বড় জয়ের সূচনা।",
        img: "images/yt-MSipbwuexuU.jpg",
        ytId: "MSipbwuexuU"
    },
    {
        name: "হাফেজ ফজলে রাব্বী",
        country: "algeria",
        countryTag: "আলজেরিয়া",
        rank: 1,
        rankText: "🥇 ১ম স্থান (বাছাই)",
        comp: "আলজেরিয়া আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা ২০২৬ — বাংলাদেশ বাছাইয়ে ১ম ও আন্তর্জাতিক আসরে ৫ম",
        note: "বাংলাদেশ থেকে ১ম হয়ে আলজেরিয়ায় অংশগ্রহণ ও আন্তর্জাতিক মূল আসরে ৫ম স্থান অর্জন।",
        img: "images/poster-fazle-algeria.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1232912449021393"
    },
    {
        name: "হাফেজ ফজলে রাব্বী",
        country: "malaysia",
        countryTag: "মালয়েশিয়া বাছাই",
        rank: 1,
        rankText: "🥇 ১ম স্থান (বাছাই)",
        comp: "মালয়েশিয়া আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা ২০২৫ (বাংলাদেশ জাতীয় বাছাই)",
        note: "বাংলাদেশ থেকে ১ম স্থান অধিকার করে আন্তর্জাতিক আসরের জন্য মনোনীত।",
        img: "images/poster-fazle-malaysia.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1029191339393506"
    },

    // 3rd Place — International
    {
        name: "হাফেজ সালেহ আহমাদ তাকরিম",
        country: "saudi",
        countryTag: "সৌদি আরব",
        rank: 3,
        rankText: "🥉 ৩য় স্থান",
        comp: "৪২তম বাদশাহ আব্দুল আজিজ আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা, মক্কা — সেপ্টেম্বর ২০২২",
        note: "১১১ দেশের ১৫৩ জন প্রতিযোগীর মধ্যে ৩য় স্থান · পুরস্কার: ১ লাখ সৌদি রিয়াল (~২৭–৩০ লাখ টাকা) ও রাষ্ট্রীয় সংবর্ধনা।",
        img: "images/yt-ielDLvWBkcU.jpg",
        ytId: "ielDLvWBkcU"
    },
    {
        name: "হাফেজ শেখ সাদ মুহাম্মদ নূর",
        country: "uk",
        countryTag: "যুক্তরাজ্য",
        rank: 3,
        rankText: "🥉 ৩য় স্থান",
        comp: "হাবিবুল কুরআন ইউকে আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা, বোল্টন — আগস্ট ২০২৬",
        note: "বোল্টনের ঐতিহাসিক জাকারিয়া জামে মসজিদে গ্রুপ A2-তে ১১০ জন প্রতিযোগীর মধ্যে ৩য় স্থান · কিতাব বিভাগ।",
        img: "images/yt-sN5dtxSjJ3g.jpg",
        ytId: "sN5dtxSjJ3g"
    },

    // Special International Honors & Representation
    {
        name: "হাফেজ সালেহ আহমাদ তাকরিম",
        country: "libya",
        countryTag: "লিবিয়া",
        rank: 0,
        rankText: "⭐ ৭ম ও সর্বকনিষ্ঠ সম্মাননা",
        comp: "১০ম লিবিয়া আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা, বেনগাজি — মে ২০২২",
        note: "বিশ্বের শীর্ষ প্রতিযোগীদের মধ্যে ৭ম স্থান এবং সর্বকনিষ্ঠ প্রতিযোগী হিসেবে বিশেষ সম্মাননা অর্জন।",
        img: "images/yt-Op66x4JJSWM.jpg",
        ytId: "Op66x4JJSWM"
    },
    {
        name: "হাফেজ ফজলে রাব্বী",
        country: "egypt",
        countryTag: "মিশর",
        rank: 0,
        rankText: "⭐ বাংলাদেশ প্রতিনিধি",
        comp: "মিশর আন্তর্জাতিক হিফজুল কুরআন প্রতিযোগিতা — ২০১৯",
        note: "আন্তর্জাতিক মঞ্চে বাংলাদেশের সরকারি প্রতিনিধি হিসেবে অংশগ্রহণ ও প্রশংসিত তিলাওয়াত।",
        img: "",
        ytId: "",
        crestLabel: "মিশর আন্তর্জাতিক কুরআন প্রতিযোগিতা ২০১৯"
    },
    {
        name: "হাফেজ নুরুদ্দিন জাকারিয়া ও মাহমুদুল হাসান আশরাফী",
        country: "saudi",
        countryTag: "সৌদি আরব",
        rank: 0,
        rankText: "⭐ প্রাক্তন ছাত্র বিজয়ী",
        comp: "৪৬তম বাদশাহ আব্দুল আজিজ আন্তর্জাতিক কুরআন প্রতিযোগিতা, মক্কা — ২০২৬",
        note: "মারকাযের প্রাক্তন ছাত্র হিসেবে ১৫ পারা গ্রুপে ১৩৩ দেশের মধ্যে ১ম (নুরুদ্দিন জাকারিয়া) ও ৩০ পারায় ৩য় (মাহমুদুল হাসান আশরাফী)।",
        img: "images/poster-makkah-46th.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1419592207020082"
    },

    // National 1st, 2nd, 3rd Place (100% verified exact matching video or official poster!)
    {
        name: "হাফেজ সালেহ আহমাদ তাকরিম",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "বাংলাভিশন ‘পবিত্র কুরআনের আলো’ হিফজুল কুরআন প্রতিযোগিতা — ২০২০",
        note: "জাতীয় পর্যায়ে চ্যাম্পিয়ন (গ্র্যান্ড ফাইনাল ২০২০) হওয়ার পর আন্তর্জাতিক মঞ্চে যাত্রা।",
        img: "images/yt-DIf1Jl5WZ8c.jpg",
        ytId: "DIf1Jl5WZ8c"
    },
    {
        name: "হাফেজ আসাদুল্লাহ আবির",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "রাজকীয় সৌদি দূতাবাস ঢাকা হিফজুল কুরআন প্রতিযোগিতা — ২০২৪",
        note: "সৌদি ধর্ম মন্ত্রণালয়ের অর্থায়নে পবিত্র ওমরা পালনের সম্মাননা লাভ।",
        img: "images/poster-asadullah-abir.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=986490333663607"
    },
    {
        name: "হাফেজ ইহতিশামুল হক হিরা",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "আরটিভি (RTV) রমজান হিফজুল কুরআন প্রতিযোগিতা — ২০২৬",
        note: "জাতীয় টেলিভিশন প্রতিযোগিতায় ১ম স্থান অর্জন।",
        img: "images/poster-ramadan-2026.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1289581510021153"
    },
    {
        name: "হাফেজ জামিল বিন নূহ",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 1,
        rankText: "🥇 ১ম স্থান",
        comp: "চ্যানেল ২৪ রমজান হিফজুল কুরআন প্রতিযোগিতা — ২০২৬",
        note: "রমজান ২০২৬ টেলিভিশন প্রতিযোগিতায় চ্যাম্পিয়ন (১ম স্থান)।",
        img: "images/poster-ramadan-2026.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1289581510021153"
    },
    {
        name: "হাফেজ ফজলে রাব্বী",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 2,
        rankText: "🥈 ২য় স্থান",
        comp: "বাংলাভিশন ‘পুষ্টি পবিত্র কুরআনের আলো’ হিফজুল কুরআন প্রতিযোগিতা — ২০১৯",
        note: "জাতীয় পর্যায়ে রানার-আপ (২য় স্থান) অর্জন।",
        img: "images/yt-pavVd20txZo.jpg",
        ytId: "pavVd20txZo"
    },
    {
        name: "হাফেজ তাহমিদ চৌধুরী",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 2,
        rankText: "🥈 ২য় স্থান",
        comp: "বাংলাদেশ টেলিভিশন (BTV) রমজান হিফজুল কুরআন প্রতিযোগিতা — ২০২৬",
        note: "জাতীয় টেলিভিশন প্রতিযোগিতায় ২য় স্থান অর্জন।",
        img: "images/poster-ramadan-2026.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1289581510021153"
    },
    {
        name: "হাফেজ আনাস মাহফুজ",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 3,
        rankText: "🥉 ৩য় স্থান",
        comp: "এনটিভি ‘পিএইচপি কুরআনের আলো প্রতিভার সন্ধানে’",
        note: "কুয়েত বিশ্বজয়ের আগে জাতীয় টিভি প্রতিযোগিতায় অসাধারণ তিলাওয়াত ও ৩য় স্থান অর্জন।",
        img: "images/yt-1cGWIsq3Pfg.jpg",
        ytId: "1cGWIsq3Pfg"
    },
    {
        name: "হাফেজ তানভীর হাসান",
        country: "bangladesh",
        countryTag: "বাংলাদেশ জাতীয়",
        rank: 3,
        rankText: "🥉 ৩য় স্থান",
        comp: "বাংলাভিশন রমজান হিফজুল কুরআন প্রতিযোগিতা — ২০২৬",
        note: "জাতীয় টেলিভিশন প্রতিযোগিতায় ৩য় স্থান অর্জন।",
        img: "images/poster-ramadan-2026.jpg",
        ytId: "",
        contain: true,
        fbUrl: "https://www.facebook.com/photo/?fbid=1289581510021153"
    }
];

let currentMode = "rank";
let currentCountry = "all";
let currentRank = "all";
let currentNatRank = "all";

const intlContainer = document.getElementById("intlContainer");
const natContainer = document.getElementById("natContainer");
const countryBar = document.getElementById("countryFilters");
const rankBar = document.getElementById("rankFilters");
const natBar = document.getElementById("natFilters");

const INTL_WINNERS = WINNERS.filter((w) => w.country !== "bangladesh");
const NAT_WINNERS = WINNERS.filter((w) => w.country === "bangladesh");

// ===== Language & Theme State =====
const _qs = new URLSearchParams(window.location.search);
let currentLang = _qs.get("lang") || localStorage.getItem("mfqi_lang") || "bn";
if (!window.I18N || !window.I18N[currentLang]) currentLang = "bn";
let currentTheme = _qs.get("theme") || localStorage.getItem("mfqi_theme") || "light";

const digits = (n) => {
    const s = String(n);
    if (currentLang === "bn") return s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯" [d]);
    if (currentLang === "ar") return s.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩" [d]);
    return s;
};
const bn = digits;

function getWinnerText(w, idx) {
    if (currentLang === "bn" || !window.WINNERS_I18N || !window.WINNERS_I18N[currentLang]) return w;
    const ov = window.WINNERS_I18N[currentLang][idx];
    return ov ? { ...w,
        ...ov
    } : w;
}

function cardHTML(rawW) {
    const idx = WINNERS.indexOf(rawW);
    const w = getWinnerText(rawW, idx);
    const t = window.I18N[currentLang];
    const fallback = w.ytId ? `https://i.ytimg.com/vi/${w.ytId}/hqdefault.jpg` : "";
    const href = w.ytId ? `https://www.youtube.com/watch?v=${w.ytId}` : (w.fbUrl || "https://www.facebook.com/AlFayezMedia");
    const imgClass = w.contain ? "contain" : (w.poster ? "poster" : "");
    const cName = t.countryNames[w.country] || w.countryTag;
    const media = w.img ?
        `<img src="${w.img}" ${fallback ? `onerror="this.src='${fallback}'"` : ""} alt="${w.name}" class="${imgClass}" />` :
        `<div class="ach-crest"><div class="crest-flags"><img src="images/flags/${FLAGS[w.country]}.svg" class="cf-lg" alt="" /><img src="images/logo.jpg" class="cf-logo" alt="" /></div><span>${w.crestLabel || cName}</span></div>`;
    return `
    <article class="ach ${w.rank === 1 ? "first-place" : ""}">
      <a class="ach-img" href="${href}" target="_blank" rel="noopener">
        ${media}
        <span class="medal r${w.rank}">${w.rankText}</span>
        <span class="country-chip">${flagImg(w.country, "flag-sm")} ${cName}</span>
        ${w.ytId ? '<span class="ach-play">▶</span>' : ""}
      </a>
      <div class="ach-body">
        <h4>${w.name}</h4>
        <p class="ach-meta">${w.comp}</p>
        <p class="ach-note">${w.note}</p>
        <a class="ach-link" href="${href}" target="_blank" rel="noopener">${w.ytId ? t.watchVideo : t.viewPoster}</a>
      </div>
    </article>`;
}

function renderIntl() {
    const t = window.I18N[currentLang];
    let html = "";
    if (currentMode === "country") {
        const groups = currentCountry === "all" ? INTL_COUNTRIES : INTL_COUNTRIES.filter((c) => c.id === currentCountry);
        groups.forEach((g) => {
            const items = INTL_WINNERS.filter((w) => w.country === g.id);
            if (!items.length) return;
            html += `
        <div class="group-block">
          <div class="group-title">
            <h3>${flagImg(g.id, "flag-lg")} ${t.countryLong[g.id] || g.label}</h3>
            <span class="group-count">${digits(items.length)}${t.countUnit}</span>
          </div>
          <div class="ach-grid">${items.map(cardHTML).join("")}</div>
        </div>`;
        });
    } else {
        const groups = currentRank === "all" ? INTL_RANKS : INTL_RANKS.filter((r) => String(r.id) === currentRank);
        groups.forEach((g) => {
            const items = INTL_WINNERS.filter((w) => w.rank === g.id);
            if (!items.length) return;
            html += `
        <div class="group-block rank-${g.id}">
          <div class="group-title">
            <h3>${t.intlRankTitles[g.id] || g.label}</h3>
            <span class="group-count">${digits(items.length)}${t.countUnit}</span>
          </div>
          <div class="ach-grid">${items.map(cardHTML).join("")}</div>
        </div>`;
        });
    }
    intlContainer.innerHTML = html;
}

function renderNat() {
    const t = window.I18N[currentLang];
    let html = "";
    const groups = currentNatRank === "all" ? NAT_RANKS : NAT_RANKS.filter((r) => String(r.id) === currentNatRank);
    groups.forEach((g) => {
        const items = NAT_WINNERS.filter((w) => w.rank === g.id);
        if (!items.length) return;
        html += `
      <div class="group-block rank-${g.id}">
        <div class="group-title">
          <h3>${t.natRankTitles[g.id] || g.label}</h3>
          <span class="group-count">${digits(items.length)}${t.countUnit}</span>
        </div>
        <div class="ach-grid">${items.map(cardHTML).join("")}</div>
      </div>`;
    });
    natContainer.innerHTML = html;
}

// Mode switcher (International)
document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentMode = btn.dataset.mode;
        countryBar.classList.toggle("hidden", currentMode !== "country");
        rankBar.classList.toggle("hidden", currentMode !== "rank");
        renderIntl();
    });
});

countryBar.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
        countryBar.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
        p.classList.add("active");
        currentCountry = p.dataset.country;
        renderIntl();
    });
});

rankBar.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
        rankBar.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
        p.classList.add("active");
        currentRank = p.dataset.rank;
        renderIntl();
    });
});

natBar.querySelectorAll(".pill").forEach((p) => {
    p.addEventListener("click", () => {
        natBar.querySelectorAll(".pill").forEach((x) => x.classList.remove("active"));
        p.classList.add("active");
        currentNatRank = p.dataset.nrank;
        renderNat();
    });
});

renderIntl();
renderNat();

// ===== Befaq Year Tabs =====
document.querySelectorAll(".ytab").forEach((t) => {
    t.addEventListener("click", () => {
        document.querySelectorAll(".ytab").forEach((x) => x.classList.remove("active"));
        document.querySelectorAll(".board-panel").forEach((p) => p.classList.remove("active"));
        t.classList.add("active");
        document.getElementById("board-" + t.dataset.year).classList.add("active");
    });
});

// ===== YouTube Video Category Filter =====
document.querySelectorAll(".vtab").forEach((t) => {
    t.addEventListener("click", () => {
        document.querySelectorAll(".vtab").forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        const cat = t.dataset.cat;
        document.querySelectorAll("#videoGrid .video").forEach((v) => {
            v.classList.toggle("hidden", cat !== "all" && v.dataset.cat !== cat);
        });
    });
});

// ===== Syllabus Toggle =====
const toggleSyl = document.getElementById("toggleSyl");
const sylGrid = document.getElementById("sylGrid");
toggleSyl.addEventListener("click", () => {
    const collapsed = sylGrid.classList.toggle("collapsed");
    const t = window.I18N[currentLang];
    toggleSyl.textContent = collapsed ? t.sylShow : t.sylHide;
});

// ===== Theme Toggle (Light / Dark) =====
const themeBtn = document.getElementById("themeBtn");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    localStorage.setItem("mfqi_theme", currentTheme);
    themeIcon.textContent = currentTheme === "dark" ? "☀️" : "🌙";
}
themeBtn.addEventListener("click", () => applyTheme(currentTheme === "dark" ? "light" : "dark"));
applyTheme(currentTheme);

// ===== Full 3-Language Switcher (BN / AR / EN) =====
function applyLang(lang) {
    if (!window.I18N || !window.I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem("mfqi_lang", lang);
    const t = window.I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    document.title = t.title;
    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));

    const setText = (sel, val) => {
        const el = document.querySelector(sel);
        if (el) el.textContent = val;
    };
    const setHtml = (sel, val) => {
        const el = document.querySelector(sel);
        if (el) el.innerHTML = val;
    };
    const setList = (sel, arr, fn) => document.querySelectorAll(sel).forEach((el, i) => {
        if (arr[i] !== undefined) fn(el, arr[i], i);
    });

    setText(".topbar-left .hide-md", t.topbarAddr);
    setText(".brand-text strong", t.brandMain);
    setText(".brand-text small", t.brandSub);
    setList("#nav a", t.nav, (el, v) => el.textContent = v);
    setHtml(".hero h1", t.heroH1);
    setText(".hero-sub", t.heroSub);
    setList(".hero-actions a", t.heroBtns, (el, v) => el.textContent = v);
    setHtml(".float-badge.b1", t.floatB1);
    setHtml(".float-badge.b2", t.floatB2);

    setText(".champ-lead strong", t.champTitle);
    setText(".champ-lead small", t.champSub);
    setList(".champ-flags .cf", t.champFlags, (el, [c, r]) => {
        el.querySelector("span").textContent = c;
        el.querySelector("b").textContent = r;
    });

    setText("#board-results .eyebrow", t.boardEyebrow);
    setText("#board-results .board-head h3", t.boardTitle);
    setList(".year-tabs .ytab", t.yearTabs, (el, v) => el.textContent = v);
    const fillBoard = (id, kpis, list) => {
        setList(`#${id} .board-kpis > div`, kpis, (el, [a, b]) => {
            el.querySelector("strong").textContent = a;
            el.querySelector("span").textContent = b;
        });
        setList(`#${id} .board-list > div`, list, (el, [a, b]) => {
            el.querySelector("b").textContent = a;
            el.querySelector("span").textContent = b;
        });
    };
    fillBoard("board-2026", t.board2026Kpis, t.board2026List);
    fillBoard("board-2025", t.board2025Kpis, t.board2025List);
    fillBoard("board-2024", t.board2024Kpis, t.board2024List);

    setText(".ticker-label", t.tickerLabel);
    setList(".ticker-items span", t.tickerItems, (el, v) => el.textContent = v);

    setText("#about .eyebrow", t.aboutEyebrow);
    setText("#about h2", t.aboutTitle);
    const aboutPs = document.querySelectorAll("#about .about-text > p");
    if (aboutPs[0]) aboutPs[0].innerHTML = t.aboutP1;
    if (aboutPs[1]) aboutPs[1].innerHTML = t.aboutP2;
    setList("#about .mini-card", t.miniCards, (el, [a, b]) => {
        el.querySelector("b").textContent = a;
        el.querySelector("small").textContent = b;
    });
    setList("#about .mission > div", t.mission, (el, [a, b]) => {
        const h4 = el.querySelector("h4");
        const ic = h4.querySelector(".sm-ic");
        h4.innerHTML = "";
        if (ic) h4.appendChild(ic);
        h4.append(" " + a);
        el.querySelector("p").textContent = b;
    });
    const lH4 = document.querySelector(".leaders-strip h4");
    if (lH4) {
        const ic = lH4.querySelector(".sm-ic");
        lH4.innerHTML = "";
        if (ic) lH4.appendChild(ic);
        lH4.append(" " + t.leadersTitle);
    }
    setList(".leaders-list > div", t.leaders, (el, [a, b]) => {
        el.querySelector("b").textContent = a;
        el.querySelector("span").textContent = b;
    });

    setText(".pillars-sec .eyebrow", t.pillarsEyebrow);
    setText(".pillars-sec h2", t.pillarsTitle);
    setText(".pillars-sec .section-head p", t.pillarsSub);
    setList(".pillars-grid .pillar", t.pillars, (el, [n, h, p]) => {
        el.querySelector("span").textContent = n;
        el.querySelector("h4").textContent = h;
        el.querySelector("p").textContent = p;
    });

    setText("#founder .founder-text .eyebrow", t.founderEyebrow);
    setText("#founder h2", t.founderName);
    setList("#founder .roles li", t.founderRoles, (el, html) => {
        const sp = el.querySelector("span");
        el.innerHTML = "";
        if (sp) el.appendChild(sp);
        el.insertAdjacentHTML("beforeend", " " + html);
    });
    setText(".book-tag", t.bookTag);
    setText(".book-info h4", t.bookTitle);
    setText(".book-info p", t.bookPub);
    setText("#founder .founder-text > p", t.founderBio);
    setText("#founder blockquote", t.founderQuote);
    setList(".founder-btns a", t.founderBtns, (el, v) => el.textContent = v);
    setText(".bayan-wrap .eyebrow", t.bayanEyebrow);
    setText(".bayan-wrap h3", t.bayanTitle);
    setText(".bayan-head > a", t.bayanAll);
    setList(".bayan-grid .bayan-card", t.bayans, (el, [v, h]) => {
        el.querySelector(".views").textContent = v;
        el.querySelector("h4").textContent = h;
    });

    setText("#achievements .eyebrow", t.intlEyebrow);
    setText("#achievements h2", t.intlTitle);
    setText("#achievements .section-head p", t.intlSub);
    setList(".mode-switch .mode-btn", t.modeBtns, (el, v) => el.textContent = v);
    setList("#rankFilters .pill", t.rankPills, (el, v) => el.textContent = v);
    document.querySelectorAll("#countryFilters .pill").forEach((el) => {
        const c = el.dataset.country;
        if (c === "all") el.textContent = t.countryAll;
        else el.innerHTML = `<img src="images/flags/${FLAGS[c]}.svg" class="flag-ic" alt="" /> ${t.countryNames[c]}`;
    });
    setText(".ach-footer a", t.intlPlaylistBtn);

    setText("#national .eyebrow", t.natEyebrow);
    setHtml("#national h2", `<img src="images/flags/bd.svg" class="flag-lg" style="display:inline-block;vertical-align:middle;margin-inline-end:8px" alt="" /> ${t.natTitle}`);
    setText("#national .section-head p", t.natSub);
    setList("#natFilters .pill", t.natPills, (el, v) => el.textContent = v);
    setText(".nat-highlight b", t.natHighlightTitle);
    setText(".nat-highlight small", t.natHighlightSub);

    setText("#press .eyebrow", t.pressEyebrow);
    setText("#press h2", t.pressTitle);
    setText("#press .section-head p", t.pressSub);
    setList(".press-logos span", t.pressLogos, (el, v) => el.textContent = v);
    setList(".press-grid .press-video", t.pressVideos, (el, [src, h, p]) => {
        el.querySelector(".views").textContent = src;
        el.querySelector("h4").textContent = h;
        el.querySelector("p").textContent = p;
    });
    setText(".state-card h4", t.stateTitle);
    setList(".state-card li", t.stateList, (el, v) => el.innerHTML = v);

    setText("#departments .eyebrow", t.deptEyebrow);
    setText("#departments h2", t.deptTitle);
    setText("#departments .section-head p", t.deptSub);
    setList("#departments .dept", t.depts, (el, [n, h, p]) => {
        el.querySelector(".dept-num").textContent = n;
        el.querySelector("h3").textContent = h;
        el.querySelector("p").textContent = p;
    });

    setText("#media .eyebrow", t.mediaEyebrow);
    setText("#media h2", t.mediaTitle);
    setText("#media .section-head p", t.mediaSub);
    setText(".pl-label", t.plLabel);
    setList(".pl-chips a", t.playlists, (el, v) => el.textContent = v);
    setList(".video-tabs .vtab", t.vtabs, (el, v) => el.textContent = v);
    setList("#videoGrid .video", t.videos, (el, v) => el.querySelector("h4").textContent = v);
    setList(".media-cta .social-card", t.socialCtas, (el, [b, sm]) => {
        el.querySelector("b").textContent = b;
        el.querySelector("small").textContent = sm;
    });

    setText("#gallery .eyebrow", t.galEyebrow);
    setText("#gallery h2", t.galTitle);
    setText("#gallery .section-head p", t.galSub);
    setList("#galleryGrid .g-item", t.gallery, (el, [b, s]) => {
        el.querySelector("figcaption b").textContent = b;
        el.querySelector("figcaption span").textContent = s;
    });

    setText("#admission .eyebrow", t.admEyebrow);
    setText("#admission h2", t.admTitle);
    setText("#admission .admission > div > p", t.admDesc);
    const reqs = document.querySelectorAll("#admission .req-box");
    if (reqs[0]) {
        reqs[0].querySelector("h4").textContent = t.admDocsTitle;
        setList("#admission .req-box ul li", t.admDocs, (el, v) => el.textContent = v);
    }
    if (reqs[1]) {
        reqs[1].querySelector("h4").textContent = t.admDirTitle;
        reqs[1].querySelector("p").innerHTML = t.admDir;
    }
    setText(".phone-box h3", t.phoneBoxTitle);
    setList(".phone-box .phone-row span", t.phoneLabels, (el, v) => el.textContent = v);
    setText(".phone-box .btn-wa", t.waBtn);
    setText(".syl-head h3", t.sylTitle);
    toggleSyl.textContent = sylGrid.classList.contains("collapsed") ? t.sylShow : t.sylHide;
    setList("#sylGrid .syl-card", t.syllabus, (el, [b, s]) => {
        el.querySelector("b").textContent = b;
        el.querySelector("span").textContent = s;
    });

    setText(".lillah-box .eyebrow", t.lillahEyebrow);
    setText(".lillah-box h3", t.lillahTitle);
    setHtml(".lillah-text p", t.lillahDesc);
    setText(".lillah-cta p", t.lillahNote);
    const lWa = document.querySelector(".lillah-btns a:nth-child(2)");
    if (lWa) lWa.textContent = t.lillahWa;

    setText(".faq-wrap .eyebrow", t.faqEyebrow);
    setText(".faq-wrap h2", t.faqTitle);
    setList(".faq-list .faq", t.faqs, (el, [q, a]) => {
        el.querySelector("summary").textContent = q;
        el.querySelector("p").textContent = a;
    });

    setText("#contact .eyebrow", t.contactEyebrow);
    setText("#contact h2", t.contactTitle);
    setList("#contact .info-item h4", t.contactLabels, (el, v) => el.textContent = v);
    setText("#contact .info-item:first-child p", t.contactAddr);
    const form = document.getElementById("contactForm");
    if (form) {
        form.name.placeholder = t.formPh[0];
        form.phone.placeholder = t.formPh[1];
        form.message.placeholder = t.formPh[2];
        form.querySelector("button[type='submit']").textContent = t.formSubmit;
    }

    setText(".footer-brand b", t.brandMain);
    setText(".footer-brand small", t.brandSub);
    const fDesc = document.querySelector(".footer-grid > div:first-child > p");
    if (fDesc) fDesc.innerHTML = t.footerDesc;
    setText(".footer-grid > div:nth-child(2) h4", t.footerQuickTitle);
    setList(".footer-grid > div:nth-child(2) a", t.footerQuick, (el, v) => el.textContent = v);
    setText(".footer-grid > div:nth-child(3) h4", t.footerContactTitle);
    setList(".footer-grid > div:nth-child(3) > p", t.footerContactLines, (el, v) => el.textContent = v);
    setList(".f-social a", t.footerSocial, (el, v) => el.textContent = v);
    const fb = document.querySelector(".footer-bottom");
    if (fb) fb.innerHTML = `© <span id="year">${digits(new Date().getFullYear())}</span> ${t.footerCopy}`;

    // Convert phone number digits cleanly for EN/AR vs BN
    const enDigits = (s) => s.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
    const bnDigits = (s) => s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯" [d]);
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
        a.textContent = lang === "bn" ? bnDigits(a.textContent) : enDigits(a.textContent);
    });

    renderIntl();
    renderNat();
}

document.querySelectorAll(".lang-btn").forEach((b) =>
    b.addEventListener("click", () => applyLang(b.dataset.lang))
);
applyLang(currentLang);

// ===== Header, Mobile Menu, Active Nav, Scroll Reveal =====
const header = document.getElementById("header");
const toTop = document.getElementById("toTop");
const nav = document.getElementById("nav");
const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    nav.classList.toggle("stuck", y > 40);
    toTop.classList.toggle("show", y > 600);
};
window.addEventListener("scroll", onScroll, {
    passive: true
});
onScroll();

const menuBtn = document.getElementById("menuBtn");
menuBtn.addEventListener("click", () => {
    nav.classList.toggle("open");
    menuBtn.classList.toggle("active");
});
nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.classList.remove("active");
    })
);

const links = [...nav.querySelectorAll("a")];
const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
            links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
        }
    }), {
        rootMargin: "-45% 0px -50% 0px"
    }
);
sections.forEach((s) => spy.observe(s));

const reveal = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            reveal.unobserve(e.target);
        }
    }), {
        threshold: 0.1
    }
);
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

// ===== Contact form → WhatsApp =====
document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const text = `আসসালামু আলাইকুম।\nনাম: ${f.name.value}\nমোবাইল: ${f.phone.value}\n\n${f.message.value}`;
    window.open(`https://wa.me/8801777754011?text=${encodeURIComponent(text)}`, "_blank");
    document.getElementById("formNote").textContent = window.I18N[currentLang].formSent;
    f.reset();
});

// ===== Photo Gallery Lightbox =====
const gItems = [...document.querySelectorAll("#galleryGrid .g-item")];
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
const lbCap = document.getElementById("lbCap");
let lbIdx = 0;

function showLb(i) {
    lbIdx = (i + gItems.length) % gItems.length;
    const item = gItems[lbIdx];
    const img = item.querySelector("img");
    const title = item.querySelector("figcaption b").textContent;
    const sub = item.querySelector("figcaption span").textContent;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = `${title} — ${sub}`;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
}
const closeLb = () => {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
};

gItems.forEach((el, i) => el.addEventListener("click", () => showLb(i)));
document.getElementById("lbClose").addEventListener("click", closeLb);
document.getElementById("lbPrev").addEventListener("click", () => showLb(lbIdx - 1));
document.getElementById("lbNext").addEventListener("click", () => showLb(lbIdx + 1));
lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLb();
});
document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") showLb(lbIdx - 1);
    if (e.key === "ArrowRight") showLb(lbIdx + 1);
});

// ===== Footer Year =====
document.getElementById("year").textContent = bn(new Date().getFullYear());