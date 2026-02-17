/**
 * ============================================
 * إدارة الموقع الجغرافي
 * Location Manager
 * ============================================
 */

const LocationManager = (() => {
    'use strict';

    const STORAGE_KEY = 'fatimi_calendar_location';

    // قاعدة بيانات المدن الرئيسية
    const CITIES_DB = {
        "YE": {
            nameAr: "اليمن", nameEn: "Yemen",
            cities: [
                { nameAr: "صنعاء", nameEn: "Sanaa", lat: 15.3694, lng: 44.1910, tz: 3 },
                { nameAr: "عدن", nameEn: "Aden", lat: 12.7855, lng: 45.0187, tz: 3 },
                { nameAr: "تعز", nameEn: "Taiz", lat: 13.5789, lng: 44.0219, tz: 3 },
                { nameAr: "الحديدة", nameEn: "Hodeidah", lat: 14.7979, lng: 42.9536, tz: 3 },
                { nameAr: "المكلا", nameEn: "Mukalla", lat: 14.5422, lng: 49.1260, tz: 3 },
                { nameAr: "إب", nameEn: "Ibb", lat: 13.9667, lng: 44.1833, tz: 3 },
                { nameAr: "ذمار", nameEn: "Dhamar", lat: 14.5333, lng: 44.4000, tz: 3 }
            ]
        },
        "SA": {
            nameAr: "السعودية", nameEn: "Saudi Arabia",
            cities: [
                { nameAr: "مكة المكرمة", nameEn: "Makkah", lat: 21.4225, lng: 39.8262, tz: 3 },
                { nameAr: "المدينة المنورة", nameEn: "Madinah", lat: 24.4672, lng: 39.6024, tz: 3 },
                { nameAr: "الرياض", nameEn: "Riyadh", lat: 24.7136, lng: 46.6753, tz: 3 },
                { nameAr: "جدة", nameEn: "Jeddah", lat: 21.4858, lng: 39.1925, tz: 3 },
                { nameAr: "الدمام", nameEn: "Dammam", lat: 26.4207, lng: 50.0888, tz: 3 },
                { nameAr: "الطائف", nameEn: "Taif", lat: 21.2703, lng: 40.4158, tz: 3 }
            ]
        },
        "AE": {
            nameAr: "الإمارات", nameEn: "UAE",
            cities: [
                { nameAr: "أبوظبي", nameEn: "Abu Dhabi", lat: 24.4539, lng: 54.3773, tz: 4 },
                { nameAr: "دبي", nameEn: "Dubai", lat: 25.2048, lng: 55.2708, tz: 4 },
                { nameAr: "الشارقة", nameEn: "Sharjah", lat: 25.3573, lng: 55.4033, tz: 4 }
            ]
        },
        "KW": {
            nameAr: "الكويت", nameEn: "Kuwait",
            cities: [
                { nameAr: "الكويت", nameEn: "Kuwait City", lat: 29.3759, lng: 47.9774, tz: 3 }
            ]
        },
        "BH": {
            nameAr: "البحرين", nameEn: "Bahrain",
            cities: [
                { nameAr: "المنامة", nameEn: "Manama", lat: 26.2285, lng: 50.5860, tz: 3 }
            ]
        },
        "QA": {
            nameAr: "قطر", nameEn: "Qatar",
            cities: [
                { nameAr: "الدوحة", nameEn: "Doha", lat: 25.2854, lng: 51.5310, tz: 3 }
            ]
        },
        "OM": {
            nameAr: "عُمان", nameEn: "Oman",
            cities: [
                { nameAr: "مسقط", nameEn: "Muscat", lat: 23.5880, lng: 58.3829, tz: 4 }
            ]
        },
        "EG": {
            nameAr: "مصر", nameEn: "Egypt",
            cities: [
                { nameAr: "القاهرة", nameEn: "Cairo", lat: 30.0444, lng: 31.2357, tz: 2 },
                { nameAr: "الإسكندرية", nameEn: "Alexandria", lat: 31.2001, lng: 29.9187, tz: 2 }
            ]
        },
        "JO": {
            nameAr: "الأردن", nameEn: "Jordan",
            cities: [
                { nameAr: "عمّان", nameEn: "Amman", lat: 31.9454, lng: 35.9284, tz: 3 }
            ]
        },
        "LB": {
            nameAr: "لبنان", nameEn: "Lebanon",
            cities: [
                { nameAr: "بيروت", nameEn: "Beirut", lat: 33.8938, lng: 35.5018, tz: 2 }
            ]
        },
        "IQ": {
            nameAr: "العراق", nameEn: "Iraq",
            cities: [
                { nameAr: "بغداد", nameEn: "Baghdad", lat: 33.3152, lng: 44.3661, tz: 3 },
                { nameAr: "كربلاء", nameEn: "Karbala", lat: 32.6165, lng: 44.0249, tz: 3 },
                { nameAr: "النجف", nameEn: "Najaf", lat: 31.9965, lng: 44.3142, tz: 3 }
            ]
        },
        "SY": {
            nameAr: "سوريا", nameEn: "Syria",
            cities: [
                { nameAr: "دمشق", nameEn: "Damascus", lat: 33.5138, lng: 36.2765, tz: 3 }
            ]
        },
        "IN": {
            nameAr: "الهند", nameEn: "India",
            cities: [
                { nameAr: "مومباي", nameEn: "Mumbai", lat: 19.0760, lng: 72.8777, tz: 5.5 },
                { nameAr: "دلهي", nameEn: "Delhi", lat: 28.7041, lng: 77.1025, tz: 5.5 },
                { nameAr: "حيدر آباد", nameEn: "Hyderabad", lat: 17.3850, lng: 78.4867, tz: 5.5 },
                { nameAr: "أحمد آباد", nameEn: "Ahmedabad", lat: 23.0225, lng: 72.5714, tz: 5.5 },
                { nameAr: "سورت", nameEn: "Surat", lat: 21.1702, lng: 72.8311, tz: 5.5 },
                { nameAr: "بنغالور", nameEn: "Bangalore", lat: 12.9716, lng: 77.5946, tz: 5.5 }
            ]
        },
        "PK": {
            nameAr: "باكستان", nameEn: "Pakistan",
            cities: [
                { nameAr: "كراتشي", nameEn: "Karachi", lat: 24.8607, lng: 67.0011, tz: 5 },
                { nameAr: "لاهور", nameEn: "Lahore", lat: 31.5204, lng: 74.3587, tz: 5 },
                { nameAr: "إسلام آباد", nameEn: "Islamabad", lat: 33.6844, lng: 73.0479, tz: 5 }
            ]
        },
        "GB": {
            nameAr: "بريطانيا", nameEn: "United Kingdom",
            cities: [
                { nameAr: "لندن", nameEn: "London", lat: 51.5074, lng: -0.1278, tz: 0 }
            ]
        },
        "US": {
            nameAr: "أمريكا", nameEn: "United States",
            cities: [
                { nameAr: "نيويورك", nameEn: "New York", lat: 40.7128, lng: -74.0060, tz: -5 },
                { nameAr: "لوس أنجلوس", nameEn: "Los Angeles", lat: 34.0522, lng: -118.2437, tz: -8 },
                { nameAr: "شيكاغو", nameEn: "Chicago", lat: 41.8781, lng: -87.6298, tz: -6 },
                { nameAr: "هيوستن", nameEn: "Houston", lat: 29.7604, lng: -95.3698, tz: -6 }
            ]
        },
        "CA": {
            nameAr: "كندا", nameEn: "Canada",
            cities: [
                { nameAr: "تورنتو", nameEn: "Toronto", lat: 43.6532, lng: -79.3832, tz: -5 }
            ]
        },
        "MY": {
            nameAr: "ماليزيا", nameEn: "Malaysia",
            cities: [
                { nameAr: "كوالالمبور", nameEn: "Kuala Lumpur", lat: 3.1390, lng: 101.6869, tz: 8 }
            ]
        },
        "TR": {
            nameAr: "تركيا", nameEn: "Turkey",
            cities: [
                { nameAr: "إسطنبول", nameEn: "Istanbul", lat: 41.0082, lng: 28.9784, tz: 3 }
            ]
        }
    };

    // الموقع الافتراضي (صنعاء)
    const DEFAULT_LOCATION = {
        country: 'YE',
        cityIndex: 0,
        lat: 15.3694,
        lng: 44.1910,
        tz: 3,
        cityNameAr: 'صنعاء',
        cityNameEn: 'Sanaa',
        countryNameAr: 'اليمن',
        countryNameEn: 'Yemen'
    };

    let currentLocation = null;

    /**
     * تهيئة الموقع
     */
    function init() {
        // محاولة استرجاع الموقع المحفوظ
        const saved = getSavedLocation();
        if (saved) {
            currentLocation = saved;
            return Promise.resolve(currentLocation);
        }

        // محاولة تحديد الموقع تلقائياً
        return detectLocation().then(loc => {
            currentLocation = loc;
            saveLocation(loc);
            return loc;
        }).catch(() => {
            currentLocation = DEFAULT_LOCATION;
            return currentLocation;
        });
    }

    /**
     * تحديد الموقع عبر GPS
     */
    function detectLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject('Geolocation not supported');
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    const loc = findNearestCity(lat, lng);
                    resolve(loc);
                },
                (error) => {
                    console.log('GPS Error:', error.message);
                    // محاولة تحديد عبر IP
                    detectByIP().then(resolve).catch(() => {
                        reject('Location detection failed');
                    });
                },
                { timeout: 10000, maximumAge: 600000 }
            );
        });
    }

    /**
     * تحديد الموقع عبر IP
     */
    function detectByIP() {
        return fetch('https://ipapi.co/json/')
            .then(r => r.json())
            .then(data => {
                if (data.latitude && data.longitude) {
                    return findNearestCity(data.latitude, data.longitude);
                }
                return DEFAULT_LOCATION;
            })
            .catch(() => DEFAULT_LOCATION);
    }

    /**
     * البحث عن أقرب مدينة
     */
    function findNearestCity(lat, lng) {
        let nearest = null;
        let minDist = Infinity;

        for (const [code, country] of Object.entries(CITIES_DB)) {
            country.cities.forEach((city, idx) => {
                const dist = haversineDistance(lat, lng, city.lat, city.lng);
                if (dist < minDist) {
                    minDist = dist;
                    nearest = {
                        country: code,
                        cityIndex: idx,
                        lat: city.lat,
                        lng: city.lng,
                        tz: city.tz,
                        cityNameAr: city.nameAr,
                        cityNameEn: city.nameEn,
                        countryNameAr: country.nameAr,
                        countryNameEn: country.nameEn
                    };
                }
            });
        }

        // إذا كانت المسافة كبيرة جداً، استخدم الإحداثيات المباشرة
        if (minDist > 200) { // أكثر من 200 كم
            const tz = Math.round(lng / 15);
            nearest = {
                country: nearest?.country || 'XX',
                cityIndex: 0,
                lat: lat,
                lng: lng,
                tz: tz,
                cityNameAr: nearest?.cityNameAr || 'موقعك',
                cityNameEn: nearest?.cityNameEn || 'Your Location',
                countryNameAr: nearest?.countryNameAr || '',
                countryNameEn: nearest?.countryNameEn || ''
            };
        }

        return nearest;
    }

    /**
     * حساب المسافة بين نقطتين (بالكيلومتر)
     */
    function haversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    /**
     * تعيين الموقع يدوياً
     */
    function setLocation(countryCode, cityIndex) {
        const country = CITIES_DB[countryCode];
        if (!country) return null;

        const city = country.cities[cityIndex];
        if (!city) return null;

        currentLocation = {
            country: countryCode,
            cityIndex: cityIndex,
            lat: city.lat,
            lng: city.lng,
            tz: city.tz,
            cityNameAr: city.nameAr,
            cityNameEn: city.nameEn,
            countryNameAr: country.nameAr,
            countryNameEn: country.nameEn
        };

        saveLocation(currentLocation);
        return currentLocation;
    }

    /**
     * حفظ الموقع في Local Storage
     */
    function saveLocation(loc) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
        } catch (e) {
            console.log('Could not save location');
        }
    }

    /**
     * استرجاع الموقع المحفوظ
     */
    function getSavedLocation() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    }

    /**
     * الحصول على الموقع الحالي
     */
    function getCurrentLocation() {
        return currentLocation || DEFAULT_LOCATION;
    }

    /**
     * الحصول على قائمة الدول
     */
    function getCountries() {
        return Object.entries(CITIES_DB).map(([code, data]) => ({
            code,
            nameAr: data.nameAr,
            nameEn: data.nameEn
        }));
    }

    /**
     * الحصول على مدن دولة معينة
     */
    function getCities(countryCode) {
        const country = CITIES_DB[countryCode];
        if (!country) return [];
        return country.cities.map((city, index) => ({
            index,
            ...city
        }));
    }

    return {
        init,
        detectLocation,
        setLocation,
        getCurrentLocation,
        getCountries,
        getCities,
        CITIES_DB
    };
})();