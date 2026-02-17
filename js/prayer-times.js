/**
 * ============================================
 * إدارة أوقات الصلاة
 * Prayer Times Manager
 * ============================================
 */

const PrayerTimesManager = (() => {
    'use strict';

    const PRAYER_ICONS = {
        imsak: 'fas fa-hand-holding-water',
        fajr: 'fas fa-cloud-sun',
        sunrise: 'fas fa-sun',
        dhuhr: 'fas fa-sun',
        asr: 'fas fa-cloud-sun',
        maghrib: 'fas fa-moon',
        isha: 'fas fa-star'
    };

    /**
     * الحصول على أوقات الصلاة لتاريخ وموقع محدد
     */
    function getPrayerTimes(date, lat, lng, tz, method, options = {}) {
        const times = AstronomyEngine.calculatePrayerTimes(date, lat, lng, tz, method, options);

        // في حالة جمع الظهر مع العصر
        if (options.combinePrayers) {
            times.combinedDhuhrAsr = true;
        }

        return times;
    }

    /**
     * الحصول على أوقات رمضان كاملة
     */
    function getRamadanTimes(hijriYear, lat, lng, tz, method) {
        const ramadan = FatimiCalendar.getRamadanDates(hijriYear);
        const times = [];

        for (let d = 1; d <= ramadan.daysCount; d++) {
            const greg = FatimiCalendar.hijriToGregorian(hijriYear, 9, d);
            const date = new Date(greg.year, greg.month - 1, greg.day);
            const dow = FatimiCalendar.getDayOfWeek(greg.year, greg.month, greg.day);

            const dayTimes = AstronomyEngine.calculatePrayerTimes(
                date, lat, lng, tz, method, { isRamadan: true }
            );

            times.push({
                day: d,
                dayOfWeek: dow,
                gregDate: greg,
                date: date,
                ...dayTimes
            });
        }

        return {
            hijriYear,
            daysCount: ramadan.daysCount,
            gregStart: ramadan.start,
            gregEnd: ramadan.end,
            times
        };
    }

    /**
     * الحصول على الصلاة القادمة
     */
    function getNextPrayer(times, now) {
        const prayerOrder = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
        const currentTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        for (const prayer of prayerOrder) {
            if (prayer === 'sunrise') continue; // الشروق ليست صلاة
            if (times[prayer] > currentTimeStr) {
                return {
                    name: prayer,
                    time: times[prayer],
                    remaining: getTimeDifference(currentTimeStr, times[prayer])
                };
            }
        }

        // إذا مرت كل الصلوات، الصلاة القادمة هي فجر الغد
        return {
            name: 'fajr',
            time: times.fajr,
            remaining: getTimeDifferenceTomorrow(currentTimeStr, times.fajr),
            isTomorrow: true
        };
    }

    /**
     * حساب الفرق بين وقتين
     */
    function getTimeDifference(from, to) {
        const [fh, fm] = from.split(':').map(Number);
        const [th, tm] = to.split(':').map(Number);

        let diff = (th * 60 + tm) - (fh * 60 + fm);
        if (diff < 0) diff += 24 * 60;

        const hours = Math.floor(diff / 60);
        const minutes = diff % 60;
        return { hours, minutes, totalMinutes: diff };
    }

    function getTimeDifferenceTomorrow(from, to) {
        const [fh, fm] = from.split(':').map(Number);
        const [th, tm] = to.split(':').map(Number);

        const fromMins = fh * 60 + fm;
        const toMins = th * 60 + tm;
        let diff = (24 * 60 - fromMins) + toMins;

        const hours = Math.floor(diff / 60);
        const minutes = diff % 60;
        return { hours, minutes, totalMinutes: diff };
    }

    /**
     * الحصول على العد التنازلي للإفطار والإمساك
     */
    function getCountdowns(times, now) {
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const currentSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

        // تحويل أوقات إلى ثوانٍ
        function timeToSeconds(t) {
            const [h, m] = t.split(':').map(Number);
            return h * 3600 + m * 60;
        }

        const iftarSec = timeToSeconds(times.maghrib);
        const imsakSec = timeToSeconds(times.imsak);

        let iftarRemaining, imsakRemaining;

        if (currentSeconds < iftarSec) {
            iftarRemaining = iftarSec - currentSeconds;
        } else {
            iftarRemaining = 0; // مر وقت الإفطار
        }

        if (currentSeconds < imsakSec) {
            imsakRemaining = imsakSec - currentSeconds;
        } else {
            imsakRemaining = 0; // مر وقت الإمساك
        }

        return {
            iftar: {
                hours: Math.floor(iftarRemaining / 3600),
                minutes: Math.floor((iftarRemaining % 3600) / 60),
                seconds: iftarRemaining % 60,
                total: iftarRemaining
            },
            imsak: {
                hours: Math.floor(imsakRemaining / 3600),
                minutes: Math.floor((imsakRemaining % 3600) / 60),
                seconds: imsakRemaining % 60,
                total: imsakRemaining
            }
        };
    }

    return {
        getPrayerTimes,
        getRamadanTimes,
        getNextPrayer,
        getCountdowns,
        PRAYER_ICONS
    };
})();