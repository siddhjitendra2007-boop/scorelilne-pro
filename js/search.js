const searchInput = document.getElementById("global-search");
const searchBtn = document.getElementById("search-btn");
const resultStatus = document.getElementById("search-status");
const languageSelect = document.getElementById("language-select");
const themeToggle = document.getElementById("theme-toggle");

const translations = {
    en: {
        navHome: "Home",
        navLive: "Live",
        navCricket: "Cricket",
        navFootball: "Football",
        navNews: "News",
        navSchedule: "Schedule",
        navHighlights: "Highlights",
        searchPlaceholder: "Search football, cricket, news or standings...",
        heroBadge: "Live sports hub",
        heroTitle: "Live scores, breaking news and match energy in one place.",
        heroText: "Follow football, cricket, highlights and standings through a polished, real-time experience that feels like your own sports command center.",
        heroBtnPrimary: "Explore Football",
        heroBtnSecondary: "Open Cricket",
        statLive: "Live matches",
        statCoverage: "Coverage",
        statLeagues: "Leagues",
        panelLive: "Live now",
        panelFootballTitle: "Football spotlight",
        panelFootballText: "Catch the latest action, upcoming fixtures and match highlights in one view.",
        panelCta: "Open dashboard →",
        panelCricket: "Cricket update",
        panelCricketTitle: "Cricket center",
        panelCricketText: "Stay close to the latest scores, match previews and team stories.",
        panelCta2: "Visit cricket page →",
        featureFootballTitle: "Football feed",
        featureFootballText: "Live fixtures, standings and top stories from the top competitions.",
        featureFootballLink: "Go to football →",
        featureCricketTitle: "Cricket hub",
        featureCricketText: "Fast updates, match schedules and rich cricket content across the page.",
        featureCricketLink: "Go to cricket →",
        featureHighlightsTitle: "Highlights",
        featureHighlightsText: "Watch the best moments with quick links to match and tournament highlights.",
        featureHighlightsLink: "See highlights →",
        headlinesTitle: "Top headlines",
        viewAll: "View all →",
        headlineOneTitle: "Live football updates from the latest fixtures and headlines",
        headlineOneMeta: "Updated from live sports feeds",
        headlineTwoTitle: "Cricket action and latest match developments",
        headlineTwoMeta: "Updated from live sports feeds",
        headlineThreeTitle: "Highlights and key moments from the biggest matches",
        headlineThreeMeta: "Updated from live sports feeds",
        newsTitle: "Featured news",
        viewAllNews: "View all news →",
        newsTag: "Breaking",
        mainNewsTitle: "Latest sports stories from around the world",
        mainNewsText: "Breaking updates from football, cricket and matchday action delivered from live feeds.",
        readMore: "Read more →",
        smallNewsTag: "Cricket",
        smallNewsTitle: "Recent match developments and tournament headlines",
        smallNewsTag2: "Highlights",
        smallNewsTitle2: "Watch the biggest moments from the latest match action.",
        scheduleTitle: "Upcoming matches",
        scheduleLink: "See all matches →",
        matchDateOne: "Live fixture update",
        matchVenueOne: "Updated from live data",
        matchButtonOne: "View fixture",
        matchDateTwo: "Live fixture update",
        matchVenueTwo: "Updated from live data",
        matchButtonTwo: "View fixture",
        matchDateThree: "Live fixture update",
        matchVenueThree: "Updated from live data",
        matchButtonThree: "View fixture",
        languageTitle: "Choose your language",
        languageText: "Switch between English and Arabic instantly to enjoy a more personal sports experience.",
        searchHint: "Search for football, cricket, headlines or match updates.",
        footerText: "Your daily destination for live scores, sports news and match updates.",
        footerLinks: "Quick links",
        footerHome: "Home",
        footerFootball: "Football",
        footerCricket: "Cricket",
        footerNews: "News"
    },
    ar: {
        navHome: "الرئيسية",
        navLive: "مباشر",
        navCricket: "الكريكيت",
        navFootball: "الكرة القدم",
        navNews: "الأخبار",
        navSchedule: "الجدول",
        navHighlights: "الإبرازات",
        searchPlaceholder: "ابحث عن كرة قدم أو كريكيت أو أخبار أو ترتيب...",
        heroBadge: "مركز الرياضة المباشر",
        heroTitle: "نتائج مباشرة، أخبار عاجلة وحماس المباريات في مكان واحد.",
        heroText: "تابع كرة القدم والكريكيت والإبرازات والترتيبات من خلال تجربة أنيقة ومحدثة في الوقت الحقيقي.",
        heroBtnPrimary: "استكشف الكرة القدم",
        heroBtnSecondary: "افتح الكريكيت",
        statLive: "مباريات مباشرة",
        statCoverage: "تغطية",
        statLeagues: "دوريات",
        panelLive: "مباشر الآن",
        panelFootballTitle: "إبراز الكرة القدم",
        panelFootballText: "تابع أحدث الأحداث والمباريات القادمة والإبرازات في شاشة واحدة.",
        panelCta: "افتح لوحة التحكم →",
        panelCricket: "تحديث الكريكيت",
        panelCricketTitle: "مركز الكريكيت",
        panelCricketText: "ابقَ على اطلاع بالنتائج الأخيرة ومعاينات المباريات وقصص الفرق.",
        panelCta2: "زر صفحة الكريكيت →",
        featureFootballTitle: "موجز الكرة القدم",
        featureFootballText: "مباريات مباشرة وترتيبات وأخبار بارزة من أعلى البطولات.",
        featureFootballLink: "اذهب إلى الكرة القدم →",
        featureCricketTitle: "مركز الكريكيت",
        featureCricketText: "تحديثات سريعة وجداول مباريات ومحتوى غني للكريكيت.",
        featureCricketLink: "اذهب إلى الكريكيت →",
        featureHighlightsTitle: "الإبرازات",
        featureHighlightsText: "شاهد أفضل اللحظات مع روابط سريعة إلى المباريات والبطولات.",
        featureHighlightsLink: "شاهد الإبرازات →",
        headlinesTitle: "أهم العناوين",
        viewAll: "عرض الكل →",
        headlineOneTitle: "الفرق الكبيرة تسعى إلى موسم قياسي جديد",
        headlineOneMeta: "قبل دقيقتين • تحديث المباريات",
        headlineTwoTitle: "نجوم الكريكيت يستعدون لسلسلة حاسمة",
        headlineTwoMeta: "قبل 15 دقيقة • أخبار الفرق",
        headlineThreeTitle: "إبرازات جديدة لأكبر مباراة هذا الأسبوع",
        headlineThreeMeta: "قبل 37 دقيقة • إبرازات",
        newsTitle: "أخبار مميزة",
        viewAllNews: "عرض كل الأخبار →",
        newsTag: "عاجل",
        mainNewsTitle: "الفرق تتجه إلى إنهاء درامي في الدورة الأخيرة.",
        mainNewsText: "يتابع المشجعون كل مباراة مع اشتداد المنافسة عبر أوروبا.",
        readMore: "اقرأ المزيد →",
        smallNewsTag: "كريكيت",
        smallNewsTitle: "سلسلة مثيرة تتشكل عبر آخر المباريات.",
        smallNewsTag2: "إبرازات",
        smallNewsTitle2: "شاهد أبرز اللحظات من أعظم مباراة هذا الأسبوع.",
        scheduleTitle: "المباريات القادمة",
        scheduleLink: "رؤية جميع المباريات →",
        matchDateOne: "اليوم • 7:30 مساءً",
        matchVenueOne: "لوردز، لندن",
        matchButtonOne: "معاينة المباراة",
        matchDateTwo: "غداً • 9:00 مساءً",
        matchVenueTwo: "دوري الأبطال",
        matchButtonTwo: "معاينة المباراة",
        matchDateThree: "الأحد • 8:00 مساءً",
        matchVenueThree: "أوفال، لندن",
        matchButtonThree: "معاينة المباراة",
        languageTitle: "اختر لغتك",
        languageText: "بدّل بين الإنجليزية والعربية فوراً للاستمتاع بتجربة رياضية أكثر تخصيصاً.",
        searchHint: "ابحث عن كرة قدم أو كريكيت أو عناوين أو تحديثات مباريات.",
        footerText: "وجهتك اليومية لنتائج المباريات والأخبار الرياضية والتحديثات.",
        footerLinks: "روابط سريعة",
        footerHome: "الرئيسية",
        footerFootball: "الكرة القدم",
        footerCricket: "الكريكيت",
        footerNews: "الأخبار"
    }
};

function applyLanguage(lang) {
    const dictionary = translations[lang] || translations.en;
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.getAttribute("data-i18n");
        if (dictionary[key]) element.textContent = dictionary[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
        const key = element.getAttribute("data-i18n-placeholder");
        if (dictionary[key]) element.placeholder = dictionary[key];
    });
}

function performSearch() {
    const value = searchInput?.value.trim().toLowerCase();
    if (!value) {
        if (resultStatus) resultStatus.textContent = translations[languageSelect?.value || "en"].searchHint;
        document.querySelectorAll(".searchable-card").forEach((card) => card.classList.remove("matched"));
        return;
    }

    const cards = Array.from(document.querySelectorAll(".searchable-card"));
    const matches = cards.filter((card) => card.innerText.toLowerCase().includes(value));

    cards.forEach((card) => card.classList.toggle("matched", matches.includes(card)));

    if (matches.length) {
        matches[0].scrollIntoView({ behavior: "smooth", block: "center" });
        if (resultStatus) resultStatus.textContent = `Showing ${matches.length} result${matches.length > 1 ? "s" : ""} for "${value}"`;
    } else if (resultStatus) {
        resultStatus.textContent = `No results found for "${value}"`;
    }
}

if (searchBtn) searchBtn.addEventListener("click", performSearch);
if (searchInput) {
    searchInput.addEventListener("keypress", (event) => {
        if (event.key === "Enter") performSearch();
    });
    searchInput.addEventListener("input", performSearch);
}

if (languageSelect) {
    languageSelect.addEventListener("change", (event) => applyLanguage(event.target.value));
}

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-theme");
        themeToggle.textContent = document.body.classList.contains("dark-theme") ? "☀️" : "🌙";
    });
}

applyLanguage(languageSelect?.value || "en");