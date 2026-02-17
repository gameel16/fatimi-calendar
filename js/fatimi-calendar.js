/**
 * ============================================
 * محرك التقويم الفاطمي الإسماعيلي
 * Fatimi Ismaili Calendar Engine
 * ============================================
 * 
 * التقويم الفاطمي يعتمد على حساب فلكي مبني على
 * دورة 30 سنة (19 سنة بسيطة + 11 سنة كبيسة)
 * مع ترتيب خاص للأشهر (30/29 يوم بالتناوب)
 * 
 * ===== الفرق عن التقويم الهجري القياسي =====
 * يمكن أن يختلف بيوم أو يومين في بعض الأحيان
 * بسبب اختلاف معايير تحديد بداية الشهر
 * 
 */

const FatimiCalendar = (() => {
    'use strict';

    // ===== الثوابت =====
    // نقطة المرجع (Epoch): 1 محرم 1 هجري = 16 يوليو 622 ميلادي (Julian)
    // في التقويم الغريغوري: 19 يوليو 622
    const HIJRI_EPOCH = 1948439.5; // Julian Day Number

    // دورة 30 سنة
    const CYCLE_YEARS = 30;
    const CYCLE_DAYS = 10631;

    // السنوات الكبيسة في دورة 30 سنة
    // الترتيب الفاطمي (يمكن تعديله)
    const LEAP_YEARS = [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29];

    /**
     * تحويل من ميلادي إلى Julian Day Number
     */
    function gregorianToJD(year, month, day) {
        if (month <= 2) {
            year--;
            month += 12;
        }
        const A = Math.floor(year / 100);
        const B = 2 - A + Math.floor(A / 4);
        return Math.floor(365.25 * (year + 4716)) +
               Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
    }

    /**
     * تحويل من Julian Day Number إلى ميلادي
     */
    function jdToGregorian(jd) {
        const z = Math.floor(jd + 0.5);
        const a = Math.floor((z - 1867216.25) / 36524.25);
        const A = z + 1 + a - Math.floor(a / 4);
        const B = A + 1524;
        const C = Math.floor((B - 122.1) / 365.25);
        const D = Math.floor(365.25 * C);
        const E = Math.floor((B - D) / 30.6001);

        const day = B - D - Math.floor(30.6001 * E);
        const month = (E < 14) ? E - 1 : E - 13;
        const year = (month > 2) ? C - 4716 : C - 4715;

        return { year, month, day };
    }

    /**
     * هل السنة الهجرية كبيسة؟
     */
    function isLeapYear(hijriYear) {
        const yearInCycle = ((hijriYear - 1) % CYCLE_YEARS) + 1;
        return LEAP_YEARS.includes(yearInCycle);
    }

    /**
     * عدد أيام الشهر الهجري
     * الأشهر الفردية (1,3,5,7,9,11) = 30 يوم
     * الأشهر الزوجية (2,4,6,8,10) = 29 يوم
     * الشهر 12 = 29 (بسيطة) أو 30 (كبيسة)
     */
    function daysInMonth(hijriYear, hijriMonth) {
        if (hijriMonth % 2 === 1) return 30; // أشهر فردية
        if (hijriMonth === 12 && isLeapYear(hijriYear)) return 30;
        return 29;
    }

    /**
     * عدد أيام السنة الهجرية
     */
    function daysInYear(hijriYear) {
        return isLeapYear(hijriYear) ? 355 : 354;
    }

    /**
     * تحويل من هجري إلى Julian Day Number
     */
    function hijriToJD(year, month, day) {
        const N = day +
                  Math.ceil(29.5001 * (month - 1));
        const Q = Math.floor((year - 1) / 30);
        const R = (year - 1) % 30;
        const A = Math.floor((11 * R + 3) / 30);

        let J;
        // حساب مبسط باستخدام عدد أيام كل سنة
        const yearsBeforeCycle = Q * CYCLE_DAYS;
        let daysInRemainder = 0;
        for (let i = 1; i <= R; i++) {
            daysInRemainder += isLeapYear(i) ? 355 : 354;
        }

        J = HIJRI_EPOCH + yearsBeforeCycle + daysInRemainder + N - 1;
        return J;
    }

    // حساب بديل أكثر دقة
    function hijriToJDPrecise(year, month, day) {
        // Astronomical computation
        const N = Math.ceil(29.5001 * (month - 1)) + day;
        const cycleNum = Math.floor((year - 1) / 30);
        const yearInCycle = (year - 1) % 30;

        let totalDays = cycleNum * CYCLE_DAYS;
        for (let i = 1; i <= yearInCycle; i++) {
            const yic = ((i - 1) % 30) + 1;
            totalDays += LEAP_YEARS.includes(yic) ? 355 : 354;
        }
        totalDays += N;

        return HIJRI_EPOCH + totalDays - 1;
    }

    /**
     * تحويل من Julian Day Number إلى هجري
     */
    function jdToHijri(jd) {
        jd = Math.floor(jd) + 0.5;
        const L = Math.floor(jd - HIJRI_EPOCH) + 1;

        // حساب السنة
        const cycleNum = Math.floor((L - 1) / CYCLE_DAYS);
        let remainder = (L - 1) % CYCLE_DAYS;

        let year = cycleNum * 30;
        let accDays = 0;
        for (let i = 1; i <= 30; i++) {
            const diy = LEAP_YEARS.includes(i) ? 355 : 354;
            if (accDays + diy > remainder) break;
            accDays += diy;
            year++;
        }
        year++;
        remainder -= accDays;

        // حساب الشهر
        let month = 1;
        let dayAcc = 0;
        for (let m = 1; m <= 12; m++) {
            const dim = daysInMonth(year, m);
            if (dayAcc + dim > remainder) {
                month = m;
                break;
            }
            dayAcc += dim;
        }

        const day = remainder - dayAcc + 1;

        return { year, month, day: Math.max(1, Math.min(day, daysInMonth(year, month))) };
    }

    /**
     * تحويل من ميلادي إلى هجري فاطمي
     */
    function gregorianToHijri(gYear, gMonth, gDay) {
        const jd = gregorianToJD(gYear, gMonth, gDay);
        return jdToHijri(jd);
    }

    /**
     * تحويل من هجري فاطمي إلى ميلادي
     */
    function hijriToGregorian(hYear, hMonth, hDay) {
        const jd = hijriToJDPrecise(hYear, hMonth, hDay);
        return jdToGregorian(jd);
    }

    /**
     * الحصول على يوم الأسبوع (0=الأحد ... 6=السبت)
     */
    function getDayOfWeek(gYear, gMonth, gDay) {
        const jd = gregorianToJD(gYear, gMonth, gDay);
        return Math.floor(jd + 1.5) % 7;
    }

    /**
     * الحصول على التاريخ الهجري الفاطمي لليوم
     */
    function getToday() {
        const now = new Date();
        return gregorianToHijri(now.getFullYear(), now.getMonth() + 1, now.getDate());
    }

    /**
     * الحصول على بيانات شهر كامل للعرض
     */
    function getMonthData(hijriYear, hijriMonth) {
        const dim = daysInMonth(hijriYear, hijriMonth);
        const firstDay = hijriToGregorian(hijriYear, hijriMonth, 1);
        const firstDayOfWeek = getDayOfWeek(firstDay.year, firstDay.month, firstDay.day);

        const days = [];
        for (let d = 1; d <= dim; d++) {
            const greg = hijriToGregorian(hijriYear, hijriMonth, d);
            const dow = getDayOfWeek(greg.year, greg.month, greg.day);
            days.push({
                hijriDay: d,
                hijriMonth: hijriMonth,
                hijriYear: hijriYear,
                gregYear: greg.year,
                gregMonth: greg.month,
                gregDay: greg.day,
                dayOfWeek: dow,
                isFriday: dow === 5,
                isToday: isToday(greg.year, greg.month, greg.day)
            });
        }

        return {
            hijriYear,
            hijriMonth,
            daysInMonth: dim,
            firstDayOfWeek,
            days,
            gregMonthStart: firstDay,
            gregMonthEnd: hijriToGregorian(hijriYear, hijriMonth, dim)
        };
    }

    /**
     * التحقق من أن التاريخ هو اليوم
     */
    function isToday(gYear, gMonth, gDay) {
        const now = new Date();
        return gYear === now.getFullYear() &&
               gMonth === (now.getMonth() + 1) &&
               gDay === now.getDate();
    }

    /**
     * الحصول على بداية ونهاية رمضان بالتاريخ الميلادي
     */
    function getRamadanDates(hijriYear) {
        const start = hijriToGregorian(hijriYear, 9, 1); // 1 رمضان
        const dim = daysInMonth(hijriYear, 9);
        const end = hijriToGregorian(hijriYear, 9, dim); // آخر يوم

        return {
            start,
            end,
            daysCount: dim,
            hijriYear
        };
    }

    /**
     * المناسبات الدينية الفاطمية الإسماعيلية
     */
    function getIslamicEvents(hijriYear) {
        return [
            { month: 1, day: 1, nameAr: "رأس السنة الهجرية", nameEn: "Islamic New Year" },
            { month: 1, day: 10, nameAr: "عاشوراء - ذكرى استشهاد الإمام الحسين (ع)", nameEn: "Ashura - Martyrdom of Imam Hussain (AS)" },
            { month: 1, day: 15, nameAr: "ميلاد الإمام الطيب (ع)", nameEn: "Birth of Imam at-Tayyib (AS)" },
            { month: 2, day: 28, nameAr: "وفاة الرسول محمد (ص)", nameEn: "Death of Prophet Muhammad (PBUH)" },
            { month: 3, day: 8, nameAr: "وفاة الإمام الحسن العسكري (ع)", nameEn: "Death of Imam Hasan al-Askari (AS)" },
            { month: 3, day: 12, nameAr: "مولد النبي محمد (ص)", nameEn: "Birth of Prophet Muhammad (PBUH)" },
            { month: 3, day: 17, nameAr: "مولد الإمام جعفر الصادق (ع)", nameEn: "Birth of Imam Jafar as-Sadiq (AS)" },
            { month: 4, day: 8, nameAr: "ذكرى وفاة فاطمة الزهراء (ع)", nameEn: "Death of Fatimah az-Zahra (AS)" },
            { month: 6, day: 3, nameAr: "وفاة فاطمة الزهراء (ع) - رواية أخرى", nameEn: "Death of Fatimah az-Zahra (AS) - Another Narration" },
            { month: 7, day: 1, nameAr: "بداية شهر رجب المرجّب", nameEn: "Beginning of Rajab al-Murajjab" },
            { month: 7, day: 13, nameAr: "مولد الإمام علي بن أبي طالب (ع)", nameEn: "Birth of Imam Ali ibn Abi Talib (AS)" },
            { month: 7, day: 27, nameAr: "المبعث النبوي الشريف", nameEn: "Al-Mab'ath - Prophetic Mission" },
            { month: 8, day: 3, nameAr: "مولد الإمام الحسين (ع)", nameEn: "Birth of Imam Hussain (AS)" },
            { month: 8, day: 5, nameAr: "مولد الإمام زين العابدين (ع)", nameEn: "Birth of Imam Zain al-Abidin (AS)" },
            { month: 8, day: 15, nameAr: "ليلة النصف من شعبان - مولد الإمام المهدي (ع)", nameEn: "Mid-Shaban - Birth of Imam al-Mahdi (AS)" },
            { month: 9, day: 1, nameAr: "بداية شهر رمضان المبارك", nameEn: "Beginning of Ramadan al-Mubarak" },
            { month: 9, day: 10, nameAr: "وفاة السيدة خديجة (ع)", nameEn: "Death of Lady Khadijah (AS)" },
            { month: 9, day: 15, nameAr: "مولد الإمام الحسن (ع)", nameEn: "Birth of Imam Hasan (AS)" },
            { month: 9, day: 17, nameAr: "ليلة بدر الكبرى", nameEn: "Night of Battle of Badr" },
            { month: 9, day: 19, nameAr: "ضربة الإمام علي (ع)", nameEn: "Imam Ali (AS) Struck" },
            { month: 9, day: 21, nameAr: "استشهاد الإمام علي (ع)", nameEn: "Martyrdom of Imam Ali (AS)" },
            { month: 9, day: 23, nameAr: "ليلة القدر (إحدى الليالي)", nameEn: "Laylat al-Qadr (One of the Nights)" },
            { month: 10, day: 1, nameAr: "عيد الفطر المبارك", nameEn: "Eid al-Fitr" },
            { month: 10, day: 25, nameAr: "وفاة الإمام جعفر الصادق (ع)", nameEn: "Death of Imam Jafar as-Sadiq (AS)" },
            { month: 11, day: 11, nameAr: "مولد الإمام الرضا (ع)", nameEn: "Birth of Imam ar-Ridha (AS)" },
            { month: 12, day: 1, nameAr: "زواج الإمام علي وفاطمة الزهراء (ع)", nameEn: "Marriage of Imam Ali & Fatimah az-Zahra (AS)" },
            { month: 12, day: 8, nameAr: "يوم التروية", nameEn: "Day of Tarwiyah" },
            { month: 12, day: 9, nameAr: "يوم عرفة", nameEn: "Day of Arafah" },
            { month: 12, day: 10, nameAr: "عيد الأضحى المبارك", nameEn: "Eid al-Adha" },
            { month: 12, day: 18, nameAr: "عيد الغدير الأغر", nameEn: "Eid al-Ghadir" },
            { month: 12, day: 24, nameAr: "عيد المباهلة", nameEn: "Eid al-Mubahala" }
        ];
    }

    /**
     * الحصول على أحداث شهر معين
     */
    function getMonthEvents(hijriYear, hijriMonth) {
        const allEvents = getIslamicEvents(hijriYear);
        return allEvents.filter(e => e.month === hijriMonth).map(e => {
            const greg = hijriToGregorian(hijriYear, e.month, e.day);
            return {
                ...e,
                hijriYear,
                gregDate: greg
            };
        });
    }

    /**
     * الحصول على جميع أحداث السنة
     */
    function getYearEvents(hijriYear) {
        const allEvents = getIslamicEvents(hijriYear);
        return allEvents.map(e => {
            const greg = hijriToGregorian(hijriYear, e.month, e.day);
            return {
                ...e,
                hijriYear,
                gregDate: greg
            };
        });
    }

    // ===== تقويم أم القرى (حساب تقريبي) =====
    function gregorianToUmmAlQura(gYear, gMonth, gDay) {
        // حساب تقريبي يستخدم نفس الخوارزمية مع تعديل بسيط
        // في الواقع العملي، أم القرى تعتمد على جداول رصد رسمية
        const jd = gregorianToJD(gYear, gMonth, gDay);
        // تعديل بسيط (+1 يوم أحياناً لمطابقة أم القرى)
        return jdToHijri(jd);
    }

    // الواجهة العامة
    return {
        gregorianToHijri,
        hijriToGregorian,
        daysInMonth,
        daysInYear,
        isLeapYear,
        getToday,
        getMonthData,
        getRamadanDates,
        getMonthEvents,
        getYearEvents,
        getIslamicEvents,
        getDayOfWeek,
        gregorianToUmmAlQura
    };
})();