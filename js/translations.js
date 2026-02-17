/**
 * ============================================
 * نظام الترجمة - التقويم الفاطمي الإسماعيلي
 * ============================================
 * تم التعديل: أسماء الأشهر الفاطمية الرسمية
 * رجب الأصب - شعبان الكريم - رمضان المعظم - شوال الكريم
 */

const TRANSLATIONS = {
    ar: {
        appTitle: "التقويم الفاطمي الإسماعيلي",
        appSubtitle: "السنة الهجرية الفاطمية",
        loading: "جارٍ تحميل التقويم الفاطمي...",
        detectingLocation: "جارٍ تحديد الموقع...",
        fatimMethod: "المعيار الفاطمي",
        ummAlquraMethodShort: "أم القرى",

        // التنقل
        navCalendar: "التقويم",
        navRamadan: "إمساكية رمضان",
        navPrayer: "أوقات الصلاة",
        navEvents: "المناسبات",

        // التقويم
        monthly: "شهري",
        yearly: "سنوي",
        today: "اليوم",
        monthEvents: "مناسبات الشهر",
        noEvents: "لا توجد مناسبات هذا الشهر",

        // أيام الأسبوع
        weekdays: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
        weekdaysShort: ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمع", "سبت"],

        // ===== الأشهر الهجرية الفاطمية (معدّلة) =====
        hijriMonths: [
            "المحرّم الحرام",      // 1
            "صفر المظفّر",        // 2
            "ربيع الأول",         // 3
            "ربيع الآخر",         // 4
            "جمادى الأولى",       // 5
            "جمادى الآخرة",       // 6
            "رجب الأصب",          // 7  ← تم التعديل
            "شعبان الكريم",       // 8  ← تم التعديل
            "رمضان المعظم",       // 9  ← تم التعديل
            "شوال الكريم",        // 10 ← تم التعديل
            "ذو القعدة",          // 11
            "ذو الحجّة"           // 12
        ],

        // أوقات الصلاة
        fajr: "الفجر",
        sunrise: "الشروق",
        dhuhr: "الظهر",
        asr: "العصر",
        maghrib: "المغرب",
        isha: "العشاء",
        imsak: "الإمساك",

        prayerTimesTitle: "أوقات الصلاة اليوم",
        nextPrayer: "الصلاة القادمة",
        remainingTime: "الوقت المتبقي",

        // رمضان
        ramadanTitle: "إمساكية شهر رمضان المعظم",
        iftarCountdown: "العد التنازلي للإفطار",
        imsakCountdown: "العد التنازلي للإمساك",
        exportPDF: "تصدير PDF",
        day: "اليوم",
        date: "التاريخ",

        hours: "ساعة",
        minutes: "دقيقة",
        seconds: "ثانية",

        // الإعدادات
        settings: "الإعدادات",
        calcMethod: "معيار الحساب الفلكي",
        fatimMethodFull: "المعيار الفاطمي الإسماعيلي",
        fatimMethodDesc: "التقويم والحساب الفاطمي الرسمي",
        ummAlquraMethod: "تقويم أم القرى",
        ummAlquraMethodDesc: "المعيار السعودي الرسمي",
        prayerCombining: "جمع الصلوات",
        combineDhuhrAsr: "جمع الظهر مع العصر",
        locationSettings: "إعدادات الموقع",
        country: "الدولة",
        city: "المدينة",
        detectGPS: "تحديد تلقائي GPS",

        // المناسبات
        eventsTitle: "المناسبات الدينية الفاطمية",

        // التوقيع
        designedBy: "تصميم وتطوير",

        // الأيام
        dayNames: [
            "الأحد", "الإثنين", "الثلاثاء", "الأربعاء",
            "الخميس", "الجمعة", "السبت"
        ],

        // الأشهر الميلادية
        gregMonths: [
            "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
        ],

        hijriYear: "هـ",
        gregorianYear: "م",
        combined: "(مجموعة)",
        notRamadan: "ليس شهر رمضان المعظم حالياً",
        ramadanWillStart: "سيبدأ رمضان المعظم قريباً إن شاء الله"
    },

    en: {
        appTitle: "Fatimi Ismaili Calendar",
        appSubtitle: "Fatimi Hijri Year",
        loading: "Loading Fatimi Calendar...",
        detectingLocation: "Detecting location...",
        fatimMethod: "Fatimi Method",
        ummAlquraMethodShort: "Umm Al-Qura",

        navCalendar: "Calendar",
        navRamadan: "Ramadan Imsakia",
        navPrayer: "Prayer Times",
        navEvents: "Events",

        monthly: "Monthly",
        yearly: "Yearly",
        today: "Today",
        monthEvents: "Month Events",
        noEvents: "No events this month",

        weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],

        // ===== Fatimi Hijri Months (Modified) =====
        hijriMonths: [
            "Al-Muharram al-Haraam",     // 1
            "Safar al-Muzaffar",         // 2
            "Rabi al-Awwal",             // 3
            "Rabi al-Aakhar",            // 4
            "Jumada al-Ula",             // 5
            "Jumada al-Ukhra",           // 6
            "Rajab al-Asab",             // 7  ← Modified
            "Shabaan al-Karim",          // 8  ← Modified
            "Ramadan al-Moazzam",        // 9  ← Modified
            "Shawwal al-Karim",          // 10 ← Modified
            "Dhul Qaadah",               // 11
            "Dhul Hijjah"                // 12
        ],

        fajr: "Fajr",
        sunrise: "Sunrise",
        dhuhr: "Dhuhr",
        asr: "Asr",
        maghrib: "Maghrib",
        isha: "Isha",
        imsak: "Imsak",

        prayerTimesTitle: "Today's Prayer Times",
        nextPrayer: "Next Prayer",
        remainingTime: "Remaining",

        ramadanTitle: "Ramadan al-Moazzam Imsakia",
        iftarCountdown: "Iftar Countdown",
        imsakCountdown: "Imsak Countdown",
        exportPDF: "Export PDF",
        day: "Day",
        date: "Date",

        hours: "Hours",
        minutes: "Minutes",
        seconds: "Seconds",

        settings: "Settings",
        calcMethod: "Calculation Method",
        fatimMethodFull: "Fatimi Ismaili Method",
        fatimMethodDesc: "Official Fatimi Calendar & Calculation",
        ummAlquraMethod: "Umm Al-Qura",
        ummAlquraMethodDesc: "Official Saudi Standard",
        prayerCombining: "Prayer Combining",
        combineDhuhrAsr: "Combine Dhuhr with Asr",
        locationSettings: "Location Settings",
        country: "Country",
        city: "City",
        detectGPS: "Auto-detect GPS",

        eventsTitle: "Fatimi Religious Events",
        designedBy: "Design & Development",

        dayNames: [
            "Sunday", "Monday", "Tuesday", "Wednesday",
            "Thursday", "Friday", "Saturday"
        ],

        gregMonths: [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ],

        hijriYear: "AH",
        gregorianYear: "CE",
        combined: "(Combined)",
        notRamadan: "It's not Ramadan al-Moazzam currently",
        ramadanWillStart: "Ramadan al-Moazzam will start soon, Insha'Allah"
    }
};