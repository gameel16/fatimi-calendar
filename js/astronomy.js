/**
 * ============================================
 * محرك الحسابات الفلكية الدقيقة
 * Astronomical Calculation Engine
 * ============================================
 * 
 * هذا الملف يحتوي على جميع المعادلات الفلكية
 * المستخدمة في حساب أوقات الصلاة
 * 
 * ===== أماكن التعديل =====
 * 
 * زوايا الفجر والعشاء: ابحث عن CALCULATION_PARAMS
 * معادلة العصر: ابحث عن ASR_FACTOR
 * وقت الإمساك: ابحث عن IMSAK_MINUTES
 * 
 */

const AstronomyEngine = (() => {
    'use strict';

    // ===== معاملات الحساب =====
    // ===== CALCULATION_PARAMS =====
    const CALC_METHODS = {
        /**
         * المعيار الفاطمي الإسماعيلي الرسمي
         * Fatimi Ismaili Official Method
         * 
         * زاوية الفجر: 18 درجة (قابلة للتعديل)
         * زاوية العشاء: 18 درجة (قابلة للتعديل)
         * معامل العصر: 1 (شافعي - حنفي: 2)
         */
        fatimi: {
            name: 'Fatimi Ismaili',
            fajrAngle: 18,      // ← تعديل زاوية الفجر الفاطمية
            ishaAngle: 18,      // ← تعديل زاوية العشاء الفاطمية
            asrFactor: 1,       // ← ASR_FACTOR: 1=شافعي، 2=حنفي
            imsakMinutes: 10,   // ← IMSAK_MINUTES: دقائق قبل الفجر
            midnightMethod: 'standard' // standard أو jafari
        },

        /**
         * تقويم أم القرى
         * Umm Al-Qura Method
         * 
         * زاوية الفجر: 18.5 درجة
         * العشاء: 90 دقيقة بعد المغرب (في رمضان: 120 دقيقة)
         */
        'umm-alqura': {
            name: 'Umm Al-Qura',
            fajrAngle: 18.5,    // ← تعديل زاوية الفجر لأم القرى
            ishaAngle: 0,       // لا تستخدم - يحسب بالدقائق
            ishaMinutes: 90,    // ← دقائق العشاء بعد المغرب
            ishaMinutesRamadan: 120, // ← دقائق العشاء في رمضان
            asrFactor: 1,
            imsakMinutes: 10,
            midnightMethod: 'standard'
        }
    };

    // ===== الثوابت الفلكية =====
    const DEG_TO_RAD = Math.PI / 180;
    const RAD_TO_DEG = 180 / Math.PI;

    // ===== الدوال الرياضية المساعدة =====
    function sin(d) { return Math.sin(d * DEG_TO_RAD); }
    function cos(d) { return Math.cos(d * DEG_TO_RAD); }
    function tan(d) { return Math.tan(d * DEG_TO_RAD); }
    function arcsin(x) { return RAD_TO_DEG * Math.asin(x); }
    function arccos(x) { return RAD_TO_DEG * Math.acos(x); }
    function arctan2(y, x) { return RAD_TO_DEG * Math.atan2(y, x); }
    function fixAngle(a) { return fix(a, 360); }
    function fixHour(a) { return fix(a, 24); }
    function fix(a, b) { a = a - b * Math.floor(a / b); return (a < 0) ? a + b : a; }

    /**
     * حساب Julian Date
     */
    function julianDate(year, month, day) {
        if (month <= 2) {
            year -= 1;
            month += 12;
        }
        const A = Math.floor(year / 100);
        const B = 2 - A + Math.floor(A / 4);
        return Math.floor(365.25 * (year + 4716)) +
               Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
    }

    /**
     * حساب موقع الشمس
     * Sun Position Calculation
     */
    function sunPosition(jd) {
        const D = jd - 2451545.0;
        const g = fixAngle(357.529 + 0.98560028 * D);
        const q = fixAngle(280.459 + 0.98564736 * D);
        const L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
        const e = 23.439 - 0.00000036 * D;

        const RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
        const Dec = arcsin(sin(e) * sin(L));
        const EqT = q / 15 - fixHour(RA);

        return { declination: Dec, equation: EqT };
    }

    /**
     * حساب وقت منتصف النهار (الظهر)
     */
    function computeMidDay(t, longitude, timezone) {
        const jd = julianDate(t.year, t.month, t.day);
        const sun = sunPosition(jd + 0.5); // تقريب
        const midday = 12 - sun.equation;
        // تعديل المنطقة الزمنية وخط الطول
        return midday + (timezone - longitude / 15);
    }

    /**
     * حساب وقت بزاوية معينة
     * Time for a given angle below horizon
     */
    function computeTime(angle, t, latitude, longitude, timezone, direction) {
        const jd = julianDate(t.year, t.month, t.day);
        const sun = sunPosition(jd + 0.5);
        const D = sun.declination;
        const midday = computeMidDay(t, longitude, timezone);

        const numerator = -sin(angle) - sin(D) * sin(latitude);
        const denominator = cos(D) * cos(latitude);

        let cosHA = numerator / denominator;

        // التحقق من القيم الحدية (مناطق عالية خط العرض)
        if (cosHA > 1) cosHA = 1;
        if (cosHA < -1) cosHA = -1;

        const HA = arccos(cosHA) / 15;

        if (direction === 'ccw') {
            return midday - HA; // الفجر - قبل الظهر
        } else {
            return midday + HA; // المغرب/العشاء - بعد الظهر
        }
    }

    /**
     * حساب وقت العصر
     * Asr Time Calculation
     * asrFactor: 1 للشافعي، 2 للحنفي
     */
    function computeAsr(factor, t, latitude, longitude, timezone) {
        const jd = julianDate(t.year, t.month, t.day);
        const sun = sunPosition(jd + 0.5);
        const D = sun.declination;
        const midday = computeMidDay(t, longitude, timezone);

        const angle = -arctan2(1, factor + tan(Math.abs(latitude - D)));
        return computeTime(angle, t, latitude, longitude, timezone, 'cw');
    }

    /**
     * الحساب الرئيسي لأوقات الصلاة
     * Main Prayer Times Calculation
     * 
     * @param {Date} date - التاريخ
     * @param {number} latitude - خط العرض
     * @param {number} longitude - خط الطول
     * @param {number} timezone - المنطقة الزمنية
     * @param {string} method - معيار الحساب (fatimi أو umm-alqura)
     * @param {object} options - خيارات إضافية
     * @returns {object} أوقات الصلاة
     */
    function calculatePrayerTimes(date, latitude, longitude, timezone, method = 'fatimi', options = {}) {
        const params = CALC_METHODS[method] || CALC_METHODS.fatimi;
        const isRamadan = options.isRamadan || false;

        const t = {
            year: date.getFullYear(),
            month: date.getMonth() + 1,
            day: date.getDate()
        };

        // حساب الأوقات الأساسية
        const midday = computeMidDay(t, longitude, timezone);

        // الفجر
        const fajr = computeTime(params.fajrAngle, t, latitude, longitude, timezone, 'ccw');

        // الشروق (زاوية 0.833 تحت الأفق - تعوض عن الانكسار والقطر)
        const sunrise = computeTime(0.833, t, latitude, longitude, timezone, 'ccw');

        // الظهر
        const dhuhr = midday + (1 / 60); // إضافة دقيقة احتياط

        // العصر
        const asr = computeAsr(params.asrFactor, t, latitude, longitude, timezone);

        // المغرب (زاوية 0.833)
        const maghrib = computeTime(0.833, t, latitude, longitude, timezone, 'cw');

        // العشاء
        let isha;
        if (method === 'umm-alqura') {
            // أم القرى: العشاء = المغرب + 90 دقيقة (أو 120 في رمضان)
            const minutes = isRamadan ? params.ishaMinutesRamadan : params.ishaMinutes;
            isha = maghrib + minutes / 60;
        } else {
            // الفاطمي: حساب بالزاوية
            isha = computeTime(params.ishaAngle, t, latitude, longitude, timezone, 'cw');
        }

        // الإمساك (قبل الفجر بعدد دقائق محدد)
        const imsak = fajr - (params.imsakMinutes / 60);

        // تنسيق النتائج
        return {
            imsak: formatTime(imsak),
            fajr: formatTime(fajr),
            sunrise: formatTime(sunrise),
            dhuhr: formatTime(dhuhr),
            asr: formatTime(asr),
            maghrib: formatTime(maghrib),
            isha: formatTime(isha),
            // القيم الخام (ساعات عشرية)
            raw: {
                imsak, fajr, sunrise, dhuhr, asr, maghrib, isha
            }
        };
    }

    /**
     * تنسيق الوقت من ساعات عشرية إلى HH:MM
     */
    function formatTime(hours) {
        if (isNaN(hours)) return '--:--';
        hours = fixHour(hours + 0.5 / 60); // تقريب إلى أقرب دقيقة
        const h = Math.floor(hours);
        const m = Math.floor((hours - h) * 60);
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    /**
     * تحويل وقت نصي إلى كائن Date
     */
    function timeStringToDate(timeStr, date) {
        const [h, m] = timeStr.split(':').map(Number);
        const d = new Date(date);
        d.setHours(h, m, 0, 0);
        return d;
    }

    /**
     * الحصول على معاملات الحساب (للتعديل من الخارج)
     */
    function getMethodParams(method) {
        return { ...CALC_METHODS[method] };
    }

    /**
     * تعيين معاملات مخصصة
     */
    function setMethodParams(method, params) {
        if (CALC_METHODS[method]) {
            Object.assign(CALC_METHODS[method], params);
        }
    }

    // الواجهة العامة
    return {
        calculatePrayerTimes,
        formatTime,
        timeStringToDate,
        getMethodParams,
        setMethodParams,
        CALC_METHODS
    };
})();