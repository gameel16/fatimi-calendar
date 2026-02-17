/**
 * ============================================
 * تصدير الإمساكية بصيغة PDF
 * ============================================
 */

const PDFExporter = (() => {
    'use strict';

    function exportImsakia(ramadanData, location, lang, method) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
        });

        const isAr = lang === 'ar';
        const t = TRANSLATIONS[lang];

        // العنوان
        doc.setFontSize(18);
        doc.setTextColor(180, 140, 20);
        const title = isAr ? 'إمساكية شهر رمضان المبارك' : 'Ramadan Al-Mubarak Imsakia';
        doc.text(title, 148.5, 15, { align: 'center' });

        // السنة والموقع
        doc.setFontSize(11);
        doc.setTextColor(100, 100, 100);
        const yearText = `${ramadanData.hijriYear} ${t.hijriYear} | ${ramadanData.gregStart.year} ${t.gregorianYear}`;
        doc.text(yearText, 148.5, 22, { align: 'center' });

        const locText = isAr ?
            `${location.cityNameAr} - ${location.countryNameAr}` :
            `${location.cityNameEn} - ${location.countryNameEn}`;
        doc.text(locText, 148.5, 28, { align: 'center' });

        const methodText = method === 'fatimi' ?
            (isAr ? 'المعيار الفاطمي الإسماعيلي' : 'Fatimi Ismaili Method') :
            (isAr ? 'تقويم أم القرى' : 'Umm Al-Qura Method');
        doc.text(methodText, 148.5, 33, { align: 'center' });

        // تحضير بيانات الجدول
        const headers = [
            isAr ? 'اليوم' : 'Day',
            isAr ? 'التاريخ' : 'Date',
            isAr ? 'الإمساك' : 'Imsak',
            isAr ? 'الفجر' : 'Fajr',
            isAr ? 'الشروق' : 'Sunrise',
            isAr ? 'الظهر' : 'Dhuhr',
            isAr ? 'العصر' : 'Asr',
            isAr ? 'المغرب' : 'Maghrib',
            isAr ? 'العشاء' : 'Isha'
        ];

        const rows = ramadanData.times.map(day => {
            const dayName = isAr ? t.dayNames[day.dayOfWeek] : t.dayNames[day.dayOfWeek];
            const dateStr = `${day.gregDate.day}/${day.gregDate.month}`;
            return [
                `${day.day} - ${dayName}`,
                dateStr,
                day.imsak,
                day.fajr,
                day.sunrise,
                day.dhuhr,
                day.asr,
                day.maghrib,
                day.isha
            ];
        });

        doc.autoTable({
            head: [headers],
            body: rows,
            startY: 38,
            theme: 'grid',
            styles: {
                fontSize: 8,
                cellPadding: 2,
                halign: 'center',
                valign: 'middle',
                font: 'helvetica'
            },
            headStyles: {
                fillColor: [180, 140, 20],
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                fontSize: 9
            },
            alternateRowStyles: {
                fillColor: [245, 245, 245]
            },
            columnStyles: {
                0: { cellWidth: 35 },
                1: { cellWidth: 20 }
            }
        });

        // التوقيع
        const pageHeight = doc.internal.pageSize.height;
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text('Design & Development: Jameel Dawood | WhatsApp: +967 735 347 777', 148.5, pageHeight - 5, { align: 'center' });

        // حفظ الملف
        const fileName = `Ramadan_Imsakia_${ramadanData.hijriYear}AH.pdf`;
        doc.save(fileName);
    }

    return { exportImsakia };
})();