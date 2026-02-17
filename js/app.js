/**
 * ============================================
 * التطبيق الرئيسي - التقويم الفاطمي الإسماعيلي
 * Main Application Controller
 * ============================================
 * تم التعديل:
 * - أسماء الأشهر (رجب الأصب، شعبان الكريم، رمضان المعظم، شوال الكريم)
 * - معايرة التقويم: 1 رمضان المعظم 1447 = 17/02/2026
 */

const App = (() => {
    'use strict';

    // ===== الحالة العامة =====
    let state = {
        lang: 'ar',
        method: 'fatimi',
        combinePrayers: true,
        currentHijriYear: 0,
        currentHijriMonth: 0,
        currentView: 'calendar',
        calendarView: 'monthly',
        eventsYear: 0,
        location: null,
        prayerTimes: null,
        ramadanData: null,
        countdownInterval: null,
        prayerUpdateInterval: null
    };

    // ===== التهيئة =====
    function init() {
        // تحميل الإعدادات المحفوظة
        loadSettings();

        // التحقق من معايرة التقويم
        console.log('🌙 بدء تهيئة التقويم الفاطمي الإسماعيلي...');
        FatimiCalendar.verifyCalibration();

        // تحديد التاريخ الهجري الحالي
        const today = FatimiCalendar.getToday();
        state.currentHijriYear = today.year;
        state.currentHijriMonth = today.month;
        state.eventsYear = today.year;

        console.log(`📅 اليوم: ${today.day} ${TRANSLATIONS.ar.hijriMonths[today.month - 1]} ${today.year} هـ`);

        // تطبيق اللغة
        applyLanguage();

        // تهيئة الموقع
        LocationManager.init().then(loc => {
            state.location = loc;
            updateLocationDisplay();
            populateLocationSelectors();

            // حساب أوقات الصلاة
            updatePrayerTimes();

            // عرض التقويم
            renderCalendar();

            // عرض التاريخ في الشريط العلوي
            updateHeaderDates();

            // إخفاء شاشة التحميل
            setTimeout(() => {
                document.getElementById('loading-screen').classList.add('hidden');
            }, 2000);

            // بدء العدادات
            startCountdowns();
            startPrayerUpdater();
        });

        // ربط الأحداث
        bindEvents();
    }

    // ===== إدارة اللغة =====
    function applyLanguage() {
        const html = document.documentElement;
        html.lang = state.lang;
        html.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

        const t = TRANSLATIONS[state.lang];

        // تحديث جميع العناصر المترجمة
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (t[key]) {
                el.textContent = t[key];
            }
        });

        // تحديث زر اللغة
        document.getElementById('lang-label').textContent = state.lang === 'ar' ? 'EN' : 'عربي';
    }

    function toggleLanguage() {
        state.lang = state.lang === 'ar' ? 'en' : 'ar';
        saveSettings();
        applyLanguage();
        renderAll();
    }

    function renderAll() {
        renderCalendar();
        updateHeaderDates();
        updateLocationDisplay();
        updatePrayerTimesUI();

        // إعادة رسم القسم النشط
        switch (state.currentView) {
            case 'ramadan': renderRamadanView(); break;
            case 'events': renderEventsView(); break;
        }
    }

    // ===== تحديث الشريط العلوي =====
    function updateHeaderDates() {
        const t = TRANSLATIONS[state.lang];
        const today = FatimiCalendar.getToday();
        const now = new Date();

        // التاريخ الهجري الفاطمي
        const hijriText = `${today.day} ${t.hijriMonths[today.month - 1]} ${today.year} ${t.hijriYear}`;
        document.getElementById('today-hijri').textContent = hijriText;

        // التاريخ الميلادي
        const gregText = `${now.getDate()} ${t.gregMonths[now.getMonth()]} ${now.getFullYear()} ${t.gregorianYear}`;
        document.getElementById('today-gregorian').textContent = gregText;

        // معيار الحساب
        document.getElementById('current-method').textContent =
            state.method === 'fatimi' ? t.fatimMethod : t.ummAlquraMethodShort;
    }

    function updateLocationDisplay() {
        const loc = state.location || LocationManager.getCurrentLocation();
        const name = state.lang === 'ar' ?
            `${loc.cityNameAr}، ${loc.countryNameAr}` :
            `${loc.cityNameEn}, ${loc.countryNameEn}`;
        document.getElementById('current-location').textContent = name;
    }

    // ===== التقويم =====
    function renderCalendar() {
        if (state.calendarView === 'monthly') {
            renderMonthlyCalendar();
        } else {
            renderYearlyCalendar();
        }
    }

    function renderMonthlyCalendar() {
        const t = TRANSLATIONS[state.lang];
        const monthData = FatimiCalendar.getMonthData(state.currentHijriYear, state.currentHijriMonth);

        // تحديث عنوان الشهر (بالأسماء المعدّلة)
        document.getElementById('calendar-month-name').textContent =
            t.hijriMonths[state.currentHijriMonth - 1];

        document.getElementById('calendar-year-hijri').textContent =
            `${state.currentHijriYear} ${t.hijriYear}`;

        // الأشهر الميلادية المقابلة
        const gregStart = monthData.gregMonthStart;
        const gregEnd = monthData.gregMonthEnd;
        let gregText = `${t.gregMonths[gregStart.month - 1]} ${gregStart.year}`;
        if (gregStart.month !== gregEnd.month || gregStart.year !== gregEnd.year) {
            gregText += ` - ${t.gregMonths[gregEnd.month - 1]} ${gregEnd.year}`;
        }
        document.getElementById('calendar-year-greg').textContent = gregText;

        // أسماء أيام الأسبوع
        const weekdaysHeader = document.getElementById('weekdays-header');
        weekdaysHeader.innerHTML = '';
        t.weekdaysShort.forEach(day => {
            const cell = document.createElement('div');
            cell.className = 'weekday-cell';
            cell.textContent = day;
            weekdaysHeader.appendChild(cell);
        });

        // شبكة الأيام
        const daysGrid = document.getElementById('days-grid');
        daysGrid.innerHTML = '';

        // خلايا فارغة قبل أول يوم
        for (let i = 0; i < monthData.firstDayOfWeek; i++) {
            const empty = document.createElement('div');
            empty.className = 'day-cell empty';
            daysGrid.appendChild(empty);
        }

        // الأحداث
        const events = FatimiCalendar.getMonthEvents(state.currentHijriYear, state.currentHijriMonth);
        const eventDays = new Set(events.map(e => e.day));

        // عرض الأيام
        monthData.days.forEach(day => {
            const cell = document.createElement('div');
            cell.className = 'day-cell';

            if (day.isToday) cell.classList.add('today');
            if (day.isFriday) cell.classList.add('friday');
            if (eventDays.has(day.hijriDay)) cell.classList.add('has-event');

            cell.innerHTML = `
                <span class="day-hijri">${day.hijriDay}</span>
                <span class="day-greg">${day.gregDay}/${day.gregMonth}</span>
            `;

            daysGrid.appendChild(cell);
        });

        // عرض أحداث الشهر
        renderMonthEvents(events);
    }

    function renderMonthEvents(events) {
        const t = TRANSLATIONS[state.lang];
        const container = document.getElementById('events-list');
        container.innerHTML = '';

        if (events.length === 0) {
            container.innerHTML = `<div class="no-events">${t.noEvents}</div>`;
            return;
        }

        events.forEach(event => {
            const item = document.createElement('div');
            item.className = 'event-item';

            // اسم الشهر المختصر (الكلمة الأولى)
            const monthShort = t.hijriMonths[event.month - 1].split(' ')[0];

            item.innerHTML = `
                <div class="event-date">
                    <span class="event-day">${event.day}</span>
                    <span class="event-month-name">${monthShort}</span>
                </div>
                <div class="event-info">
                    <div class="event-name">${state.lang === 'ar' ? event.nameAr : event.nameEn}</div>
                    <div class="event-greg-date">${event.gregDate.day} ${t.gregMonths[event.gregDate.month - 1]} ${event.gregDate.year}</div>
                </div>
            `;
            container.appendChild(item);
        });
    }

    function renderYearlyCalendar() {
        const t = TRANSLATIONS[state.lang];
        const container = document.getElementById('yearly-grid');
        container.innerHTML = '';

        for (let m = 1; m <= 12; m++) {
            const monthData = FatimiCalendar.getMonthData(state.currentHijriYear, m);
            const events = FatimiCalendar.getMonthEvents(state.currentHijriYear, m);
            const eventDays = new Set(events.map(e => e.day));

            const card = document.createElement('div');
            card.className = 'yearly-month-card';

            // عنوان الشهر (بالأسماء المعدّلة)
            let html = `<div class="yearly-month-header">${t.hijriMonths[m - 1]}</div>`;

            html += '<div class="yearly-month-grid">';

            // أسماء الأيام المختصرة (حرف واحد)
            t.weekdaysShort.forEach(d => {
                html += `<div class="yearly-weekday">${d.charAt(0)}</div>`;
            });

            // خلايا فارغة قبل أول يوم
            for (let i = 0; i < monthData.firstDayOfWeek; i++) {
                html += '<div class="yearly-day"></div>';
            }

            // أيام الشهر
            monthData.days.forEach(day => {
                let cls = 'yearly-day';
                if (day.isToday) cls += ' today';
                if (eventDays.has(day.hijriDay)) cls += ' has-event';
                html += `<div class="${cls}">${day.hijriDay}</div>`;
            });

            html += '</div>';
            card.innerHTML = html;

            // نقر على الشهر يفتحه في العرض الشهري
            card.addEventListener('click', () => {
                state.currentHijriMonth = m;
                state.calendarView = 'monthly';
                updateCalendarViewButtons();
                renderCalendar();
            });

            container.appendChild(card);
        }
    }

    function navigateMonth(delta) {
        state.currentHijriMonth += delta;
        if (state.currentHijriMonth > 12) {
            state.currentHijriMonth = 1;
            state.currentHijriYear++;
        } else if (state.currentHijriMonth < 1) {
            state.currentHijriMonth = 12;
            state.currentHijriYear--;
        }
        renderCalendar();
    }

    function goToToday() {
        const today = FatimiCalendar.getToday();
        state.currentHijriYear = today.year;
        state.currentHijriMonth = today.month;
        state.calendarView = 'monthly';
        updateCalendarViewButtons();
        renderCalendar();
    }

    function updateCalendarViewButtons() {
        document.querySelectorAll('[data-calendar-view]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.calendarView === state.calendarView);
        });
        document.getElementById('monthly-view').classList.toggle('active', state.calendarView === 'monthly');
        document.getElementById('yearly-view').classList.toggle('active', state.calendarView === 'yearly');
    }

    // ===== أوقات الصلاة =====
    function updatePrayerTimes() {
        const loc = state.location || LocationManager.getCurrentLocation();
        const now = new Date();
        const todayHijri = FatimiCalendar.getToday();

        state.prayerTimes = PrayerTimesManager.getPrayerTimes(
            now, loc.lat, loc.lng, loc.tz, state.method,
            {
                combinePrayers: state.combinePrayers,
                isRamadan: todayHijri.month === 9 // رمضان المعظم
            }
        );

        updatePrayerTimesUI();
    }

    function updatePrayerTimesUI() {
        const t = TRANSLATIONS[state.lang];
        const times = state.prayerTimes;
        if (!times) return;

        const loc = state.location || LocationManager.getCurrentLocation();
        const today = FatimiCalendar.getToday();
        const now = new Date();

        // تحديث عنوان أوقات الصلاة
        const dateDisplay = document.getElementById('prayer-date-display');
        if (dateDisplay) {
            dateDisplay.textContent =
                `${today.day} ${t.hijriMonths[today.month - 1]} ${today.year} ${t.hijriYear} | ` +
                `${now.getDate()} ${t.gregMonths[now.getMonth()]} ${now.getFullYear()}`;
        }

        const locDisplay = document.getElementById('prayer-location-display');
        if (locDisplay) {
            locDisplay.textContent = state.lang === 'ar' ?
                `${loc.cityNameAr}، ${loc.countryNameAr}` :
                `${loc.cityNameEn}, ${loc.countryNameEn}`;
        }

        // بطاقات الصلاة
        const container = document.getElementById('prayer-cards');
        if (!container) return;
        container.innerHTML = '';

        const prayers = [
            { key: 'fajr', icon: 'fas fa-cloud-moon', name: t.fajr },
            { key: 'sunrise', icon: 'fas fa-sun', name: t.sunrise },
            { key: 'dhuhr', icon: 'fas fa-sun', name: t.dhuhr },
            { key: 'asr', icon: 'fas fa-cloud-sun', name: t.asr },
            { key: 'maghrib', icon: 'fas fa-moon', name: t.maghrib },
            { key: 'isha', icon: 'fas fa-star', name: t.isha }
        ];

        const nextPrayer = PrayerTimesManager.getNextPrayer(times, now);

        prayers.forEach(prayer => {
            const card = document.createElement('div');
            card.className = 'prayer-card';

            if (prayer.key === nextPrayer.name) card.classList.add('active-prayer');
            if (state.combinePrayers && state.method === 'fatimi' &&
                (prayer.key === 'dhuhr' || prayer.key === 'asr')) {
                card.classList.add('combined');
            }

            card.innerHTML = `
                <div class="prayer-icon"><i class="${prayer.icon}"></i></div>
                <div class="prayer-name">${prayer.name}</div>
                <div class="prayer-time-value">${times[prayer.key]}</div>
            `;

            container.appendChild(card);
        });

        // الصلاة القادمة
        const nextPrayerInfo = prayers.find(p => p.key === nextPrayer.name);
        document.getElementById('next-prayer-name').textContent = nextPrayerInfo ? nextPrayerInfo.name : '';
        document.getElementById('next-prayer-time').textContent = nextPrayer.time;
        document.getElementById('next-prayer-countdown').textContent =
            `${t.remainingTime}: ${nextPrayer.remaining.hours}${state.lang === 'ar' ? 'س' : 'h'} ${nextPrayer.remaining.minutes}${state.lang === 'ar' ? 'د' : 'm'}`;
    }

    // ===== إمساكية رمضان المعظم =====
    function renderRamadanView() {
        const t = TRANSLATIONS[state.lang];
        const loc = state.location || LocationManager.getCurrentLocation();
        const today = FatimiCalendar.getToday();

        // تحديد سنة رمضان
        let ramadanYear = today.year;
        // إذا كنا بعد رمضان، نعرض رمضان السنة القادمة
        if (today.month > 9) {
            // لا تزال نفس السنة لأن السنة الهجرية لم تنتهِ
        }

        document.getElementById('ramadan-hijri-year').textContent = `${ramadanYear} ${t.hijriYear}`;

        const ramadanDates = FatimiCalendar.getRamadanDates(ramadanYear);
        document.getElementById('ramadan-greg-year').textContent =
            `${ramadanDates.start.year} ${t.gregorianYear}`;

        // حساب الإمساكية الكاملة
        const ramadanData = PrayerTimesManager.getRamadanTimes(
            ramadanYear, loc.lat, loc.lng, loc.tz, state.method
        );

        // ملء جدول الإمساكية
        const tbody = document.getElementById('imsakia-body');
        tbody.innerHTML = '';

        const now = new Date();

        ramadanData.times.forEach(day => {
            const tr = document.createElement('tr');
            const dayName = t.dayNames[day.dayOfWeek];

            // تمييز يوم الجمعة
            if (day.dayOfWeek === 5) tr.classList.add('friday-row');

            // تمييز اليوم الحالي
            if (day.gregDate.year === now.getFullYear() &&
                day.gregDate.month === (now.getMonth() + 1) &&
                day.gregDate.day === now.getDate()) {
                tr.classList.add('today-row');
            }

            tr.innerHTML = `
                <td>${day.day} - ${dayName}</td>
                <td>${day.gregDate.day}/${day.gregDate.month}</td>
                <td>${day.imsak}</td>
                <td>${day.fajr}</td>
                <td>${day.sunrise}</td>
                <td>${day.dhuhr}</td>
                <td>${day.asr}</td>
                <td>${day.maghrib}</td>
                <td>${day.isha}</td>
            `;

            tbody.appendChild(tr);
        });

        // حفظ بيانات رمضان للتصدير
        state.ramadanData = ramadanData;
    }

    // ===== العدّادات التنازلية =====
    function startCountdowns() {
        if (state.countdownInterval) clearInterval(state.countdownInterval);

        state.countdownInterval = setInterval(() => {
            if (!state.prayerTimes) return;

            const now = new Date();
            const countdowns = PrayerTimesManager.getCountdowns(state.prayerTimes, now);

            // عداد الإفطار
            document.getElementById('iftar-hours').textContent =
                String(countdowns.iftar.hours).padStart(2, '0');
            document.getElementById('iftar-minutes').textContent =
                String(countdowns.iftar.minutes).padStart(2, '0');
            document.getElementById('iftar-seconds').textContent =
                String(countdowns.iftar.seconds).padStart(2, '0');

            // عداد الإمساك
            document.getElementById('imsak-hours').textContent =
                String(countdowns.imsak.hours).padStart(2, '0');
            document.getElementById('imsak-minutes').textContent =
                String(countdowns.imsak.minutes).padStart(2, '0');
            document.getElementById('imsak-seconds').textContent =
                String(countdowns.imsak.seconds).padStart(2, '0');

        }, 1000);
    }

    function startPrayerUpdater() {
        // تحديث أوقات الصلاة كل دقيقة
        if (state.prayerUpdateInterval) clearInterval(state.prayerUpdateInterval);
        state.prayerUpdateInterval = setInterval(() => {
            updatePrayerTimes();
        }, 60000);
    }

    // ===== المناسبات =====
    function renderEventsView() {
        const t = TRANSLATIONS[state.lang];

        document.getElementById('events-year-display').textContent =
            `${state.eventsYear} ${t.hijriYear}`;

        const events = FatimiCalendar.getYearEvents(state.eventsYear);
        const container = document.getElementById('events-timeline');
        container.innerHTML = '';

        events.forEach(event => {
            const item = document.createElement('div');
            item.className = 'timeline-event';

            // اسم الشهر المختصر (بالأسماء المعدّلة)
            const monthShort = t.hijriMonths[event.month - 1].split(' ')[0];

            item.innerHTML = `
                <div class="timeline-date-badge">
                    <span class="t-day">${event.day}</span>
                    <span class="t-month">${monthShort}</span>
                </div>
                <div class="timeline-info">
                    <div class="t-name">${state.lang === 'ar' ? event.nameAr : event.nameEn}</div>
                    <div class="t-greg">${event.gregDate.day} ${t.gregMonths[event.gregDate.month - 1]} ${event.gregDate.year}</div>
                </div>
            `;
            container.appendChild(item);
        });
    }

    // ===== الإعدادات =====
    function populateLocationSelectors() {
        const countries = LocationManager.getCountries();
        const countrySelect = document.getElementById('country-select');
        const citySelect = document.getElementById('city-select');

        countrySelect.innerHTML = '';
        countries.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.code;
            opt.textContent = state.lang === 'ar' ? c.nameAr : c.nameEn;
            if (state.location && state.location.country === c.code) opt.selected = true;
            countrySelect.appendChild(opt);
        });

        updateCitySelector();

        countrySelect.addEventListener('change', () => {
            updateCitySelector();
        });

        citySelect.addEventListener('change', () => {
            const loc = LocationManager.setLocation(countrySelect.value, parseInt(citySelect.value));
            if (loc) {
                state.location = loc;
                onLocationChanged();
            }
        });
    }

    function updateCitySelector() {
        const countrySelect = document.getElementById('country-select');
        const citySelect = document.getElementById('city-select');
        const cities = LocationManager.getCities(countrySelect.value);

        citySelect.innerHTML = '';
        cities.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.index;
            opt.textContent = state.lang === 'ar' ? c.nameAr : c.nameEn;
            if (state.location &&
                state.location.cityIndex === c.index &&
                state.location.country === countrySelect.value) {
                opt.selected = true;
            }
            citySelect.appendChild(opt);
        });
    }

    function onLocationChanged() {
        updateLocationDisplay();
        updatePrayerTimes();
        if (state.currentView === 'ramadan') {
            renderRamadanView();
        }
    }

    function loadSettings() {
        try {
            const saved = localStorage.getItem('fatimi_calendar_settings');
            if (saved) {
                const settings = JSON.parse(saved);
                state.lang = settings.lang || 'ar';
                state.method = settings.method || 'fatimi';
                state.combinePrayers = settings.combinePrayers !== undefined ? settings.combinePrayers : true;
            }
        } catch (e) {
            console.log('Could not load settings');
        }
    }

    function saveSettings() {
        try {
            localStorage.setItem('fatimi_calendar_settings', JSON.stringify({
                lang: state.lang,
                method: state.method,
                combinePrayers: state.combinePrayers
            }));
        } catch (e) {
            console.log('Could not save settings');
        }
    }

    // ===== ربط الأحداث =====
    function bindEvents() {
        // تبديل اللغة
        document.getElementById('btn-lang').addEventListener('click', toggleLanguage);

        // التنقل بين الأقسام
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });

        // التنقل في التقويم
        document.getElementById('prev-month').addEventListener('click', () => navigateMonth(-1));
        document.getElementById('next-month').addEventListener('click', () => navigateMonth(1));
        document.getElementById('btn-today').addEventListener('click', goToToday);

        // تبديل العرض الشهري/السنوي
        document.querySelectorAll('[data-calendar-view]').forEach(btn => {
            btn.addEventListener('click', () => {
                state.calendarView = btn.dataset.calendarView;
                updateCalendarViewButtons();
                renderCalendar();
            });
        });

        // الإعدادات
        document.getElementById('btn-settings').addEventListener('click', () => {
            document.getElementById('settings-modal').classList.add('active');
        });

        document.getElementById('close-settings').addEventListener('click', () => {
            document.getElementById('settings-modal').classList.remove('active');
        });

        document.getElementById('settings-modal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                e.currentTarget.classList.remove('active');
            }
        });

        // الموقع
        document.getElementById('btn-location').addEventListener('click', () => {
            document.getElementById('settings-modal').classList.add('active');
        });

        document.getElementById('btn-detect-gps').addEventListener('click', () => {
            const btn = document.getElementById('btn-detect-gps');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ...';

            LocationManager.detectLocation().then(loc => {
                state.location = loc;
                LocationManager.setLocation(loc.country, loc.cityIndex);
                populateLocationSelectors();
                onLocationChanged();
            }).finally(() => {
                const t = TRANSLATIONS[state.lang];
                btn.disabled = false;
                btn.innerHTML = `<i class="fas fa-crosshairs"></i> <span>${t.detectGPS}</span>`;
            });
        });

        // معيار الحساب
        document.querySelectorAll('.method-option').forEach(opt => {
            opt.addEventListener('click', () => {
                const method = opt.dataset.method;
                state.method = method;

                document.querySelectorAll('.method-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                opt.querySelector('input').checked = true;

                saveSettings();
                updatePrayerTimes();
                updateHeaderDates();

                if (state.currentView === 'ramadan') {
                    renderRamadanView();
                }
            });
        });

        // جمع الصلوات
        document.getElementById('combine-prayers').addEventListener('change', (e) => {
            state.combinePrayers = e.target.checked;
            saveSettings();
            updatePrayerTimes();
        });

        // تصدير PDF
        document.getElementById('btn-export-pdf').addEventListener('click', () => {
            if (state.ramadanData) {
                const loc = state.location || LocationManager.getCurrentLocation();
                PDFExporter.exportImsakia(state.ramadanData, loc, state.lang, state.method);
            } else {
                // حساب الإمساكية أولاً ثم التصدير
                renderRamadanView();
                setTimeout(() => {
                    if (state.ramadanData) {
                        const loc = state.location || LocationManager.getCurrentLocation();
                        PDFExporter.exportImsakia(state.ramadanData, loc, state.lang, state.method);
                    }
                }, 500);
            }
        });

        // تنقل سنوات المناسبات
        document.getElementById('prev-events-year').addEventListener('click', () => {
            state.eventsYear--;
            renderEventsView();
        });

        document.getElementById('next-events-year').addEventListener('click', () => {
            state.eventsYear++;
            renderEventsView();
        });
    }

    function switchView(view) {
        state.currentView = view;

        // تحديث أزرار التنقل
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // إظهار القسم المطلوب
        document.querySelectorAll('.view-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(`view-${view}`).classList.add('active');

        // تحميل المحتوى
        switch (view) {
            case 'calendar':
                renderCalendar();
                break;
            case 'ramadan':
                renderRamadanView();
                break;
            case 'prayer':
                updatePrayerTimesUI();
                break;
            case 'events':
                renderEventsView();
                break;
        }
    }

    // ===== البدء =====
    document.addEventListener('DOMContentLoaded', init);

    return {
        getState: () => ({ ...state }),
        switchView,
        toggleLanguage,
        verifyCalendar: FatimiCalendar.verifyCalibration
    };
})();