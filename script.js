const STORAGE_KEY = 'aziz_cv_preferences_v4'; // مفتاح حفظ إعداداتك في المتصفح

const defaultPrefs = { // القيم الافتراضية لجميع الإعدادات
    theme: 'dark', // المظهر الافتراضي: داكن
    density: 'comfortable', // الكثافة الافتراضية: مريح
    motion: 'smooth', // نمط الحركة الافتراضي: انسيابي
    fontScale: '1', // حجم الخط الافتراضي: قياسي
    highlightSection: true // تفعيل إبراز القسم النشط أثناء التمرير افتراضياً
}; // نهاية القيم الافتراضية

let prefs = loadPrefs(); // تحميل الإعدادات المحفوظة مسبقاً إن وجدت
let countedOnce = false; // يمنع إعادة تشغيل عداد درجة موهبة أكثر من مرة

function loadPrefs() { // دالة قراءة الإعدادات من localStorage
    try { // محاولة القراءة بأمان
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); // تحويل النص المحفوظ إلى كائن
        return { ...defaultPrefs, ...(saved || {}) }; // دمج المحفوظ مع الافتراضي لتفادي أي نقص
    } catch { // إذا تعذرت القراءة لأي سبب
        return { ...defaultPrefs }; // إرجاع القيم الافتراضية
    } // نهاية المحاولة
} // نهاية دالة loadPrefs

function savePrefs() { // دالة حفظ الإعدادات الحالية في localStorage
    try { // محاولة الحفظ بأمان
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); // تخزين الإعدادات كنص JSON
    } catch { // تجاهل الخطأ إذا كان التخزين غير متاح
        // لا شيء
    } // نهاية المحاولة
} // نهاية دالة savePrefs

function applyPrefs() { // دالة تطبيق الإعدادات الحالية على الصفحة والأزرار
    const root = document.documentElement; // الوصول إلى عنصر html الجذري
    root.setAttribute('data-theme', prefs.theme); // تطبيق المظهر المختار
    root.setAttribute('data-density', prefs.density); // تطبيق الكثافة المختارة
    root.setAttribute('data-motion', prefs.motion); // تطبيق نمط الحركة المختار
    root.style.setProperty('--font-scale', prefs.fontScale); // تطبيق حجم الخط المختار

    document.querySelectorAll('.seg-btn').forEach((btn) => { // المرور على جميع أزرار الخيارات
        const key = btn.dataset.setting; // اسم الإعداد الخاص بالزر
        const val = btn.dataset.value; // قيمة هذا الزر
        btn.classList.toggle('is-selected', String(prefs[key]) === String(val)); // تمييز الزر المطابق للإعداد الحالي
    }); // نهاية المرور على الأزرار

    const toggle = document.getElementById('highlightSectionToggle'); // الوصول لمفتاح إبراز القسم النشط
    if (toggle) { // التحقق من وجود المفتاح
        toggle.checked = Boolean(prefs.highlightSection); // ضبط حالة المفتاح حسب الإعداد
    } // نهاية التحقق

    if (!prefs.highlightSection) { // إذا تم إيقاف إبراز القسم النشط
        document.querySelectorAll('.section-nav a').forEach((a) => a.classList.remove('is-active')); // إزالة التمييز من كل الروابط
    } else { // إذا كان مفعلاً
        updateActiveSection(); // تحديث القسم النشط حسب موقع التمرير الحالي
    } // نهاية الشرط
} // نهاية دالة applyPrefs

// فتح وإغلاق قائمة الإعدادات مع تمرير مستقل داخل القائمة
const drawer = document.getElementById('settingsDrawer'); // عنصر قائمة الإعدادات
const backdrop = document.getElementById('drawerBackdrop'); // عنصر الخلفية المظللة
const openBtn = document.getElementById('openSettingsBtn'); // زر الإعدادات في الشريط العلوي
const closeBtn = document.getElementById('closeSettingsBtn'); // زر الإغلاق ✕ داخل القائمة
const heroSettingsBtn = document.getElementById('heroSettingsBtn'); // زر تخصيص العرض في المقدمة

function isDrawerOpen() { // يتحقق هل قائمة الإعدادات مفتوحة حالياً
    return drawer.classList.contains('is-open'); // يرجع true إذا كانت مفتوحة
} // نهاية isDrawerOpen

function setDrawerState(open) { // دالة فتح أو إغلاق قائمة الإعدادات
    drawer.classList.toggle('is-open', open); // يضيف أو يزيل كلاس الفتح من القائمة
    backdrop.classList.toggle('is-open', open); // يضيف أو يزيل كلاس الفتح من الخلفية
    openBtn.setAttribute('aria-expanded', String(open)); // يحدّث حالة الوصول للزر
    document.documentElement.style.overflow = open ? 'hidden' : ''; // يمنع تمرير html خلف القائمة المفتوحة
    document.body.style.overflow = open ? 'hidden' : ''; // يمنع تمرير body خلف القائمة المفتوحة
    if (open) { // عند فتح القائمة
        drawer.scrollTop = 0; // يرجع تمرير القائمة للأعلى لتبدأ من أول خيار
    } // نهاية الشرط
} // نهاية setDrawerState

openBtn.addEventListener('click', (e) => { // عند النقر على زر الإعدادات في الأعلى
    e.stopPropagation(); // يمنع تداخل الحدث مع عناصر أخرى
    setDrawerState(!isDrawerOpen()); // يعكس حالة الفتح أو الإغلاق
}); // نهاية مستمع زر الإعدادات

heroSettingsBtn.addEventListener('click', (e) => { // عند النقر على زر تخصيص العرض في المقدمة
    e.stopPropagation(); // يمنع تداخل الحدث
    setDrawerState(true); // يفتح قائمة الإعدادات
}); // نهاية مستمع زر المقدمة

closeBtn.addEventListener('click', (e) => { // عند النقر على زر الإغلاق ✕
    e.stopPropagation(); // يمنع تداخل الحدث
    setDrawerState(false); // يغلق قائمة الإعدادات
}); // نهاية مستمع زر الإغلاق

backdrop.addEventListener('click', () => setDrawerState(false)); // يغلق القائمة عند النقر على الخلفية المظللة

document.addEventListener('keydown', (e) => { // مراقبة ضغط المفاتيح
    if (e.key === 'Escape' && isDrawerOpen()) { // إذا ضغط المستخدم Escape والقائمة مفتوحة
        setDrawerState(false); // يغلق القائمة
    } // نهاية الشرط
}); // نهاية مستمع لوحة المفاتيح

// أزرار الخيارات داخل الإعدادات
document.querySelectorAll('.seg-btn').forEach((btn) => { // ربط كل زر خيار بمستمع نقر
    btn.addEventListener('click', () => { // عند النقر على خيار
        prefs[btn.dataset.setting] = btn.dataset.value; // يحدّث القيمة في كائن الإعدادات
        savePrefs(); // يحفظ التغيير في localStorage
        applyPrefs(); // يطبّق التغيير فوراً
    }); // نهاية مستمع النقر
}); // نهاية ربط أزرار الخيارات

document.getElementById('highlightSectionToggle').addEventListener('change', (e) => { // عند تغيير مفتاح إبراز القسم النشط
    prefs.highlightSection = e.target.checked; // يخزن الحالة الجديدة
    savePrefs(); // يحفظ الإعداد
    applyPrefs(); // يطبّق الإعداد
}); // نهاية مستمع المفتاح

document.getElementById('resetSettingsBtn').addEventListener('click', () => { // عند النقر على استعادة الافتراضي
    prefs = { ...defaultPrefs }; // يعيد جميع الإعدادات للقيم الافتراضية
    savePrefs(); // يحفظ القيم الافتراضية
    applyPrefs(); // يطبّقها على الصفحة
    showToast('تمت استعادة الإعدادات الافتراضية'); // يعرض رسالة تأكيد للمستخدم
}); // نهاية مستمع زر الاستعادة

// ضبط تأخير متدرج خفيف داخل كل مجموعة
document.querySelectorAll('.reveal-group').forEach((group) => { // يمر على كل قسم قابل للظهور
    const items = group.querySelectorAll('.stagger-item'); // يجمع العناصر المتدرجة داخل القسم
    items.forEach((item, idx) => { // يعطي كل عنصر تأخيراً تصاعدياً بسيطاً
        item.style.setProperty('--stagger-delay', `${Math.min(idx * 65, 320)}ms`); // أقصى تأخير 320ms ليبقى الدخول سريعاً
    }); // نهاية ضبط التأخير لكل عنصر
}); // نهاية ضبط المجموعات

// تشغيل عداد درجة موهبة بسلاسة
function animateScoreCounter() { // دالة تحريك رقم 1728
    if (countedOnce) return; // يتوقف إذا سبق وتشغّل العداد
    const el = document.querySelector('.count-up'); // عنصر الرقم
    if (!el) return; // يتوقف إذا لم يُعثر على العنصر
    countedOnce = true; // يسجل أن العداد اشتغل

    const target = parseInt(el.dataset.target, 10) || 1728; // الرقم النهائي المطلوب الوصول له
    if (prefs.motion === 'none') { // إذا اختار المستخدم بدون حركة
        el.textContent = String(target); // يضع الرقم النهائي مباشرة بدون عدّ
        return; // يخرج من الدالة
    } // نهاية الشرط

    const duration = prefs.motion === 'subtle' ? 500 : 1000; // مدة العد حسب نمط الحركة
    const startTime = performance.now(); // وقت بداية العد بدقة عالية

    function step(now) { // دالة كل إطار حركة
        const progress = Math.min((now - startTime) / duration, 1); // نسبة التقدم من 0 إلى 1
        const eased = 1 - Math.pow(1 - progress, 3); // منحنى تباطؤ ناعم قرب النهاية
        el.textContent = String(Math.round(eased * target)); // تحديث النص بالرقم الحالي
        if (progress < 1) { // إذا لم ينتهِ الوقت
            requestAnimationFrame(step); // يطلب الإطار التالي
        } // نهاية الشرط
    } // نهاية دالة step

    requestAnimationFrame(step); // يبدأ تحريك العداد
} // نهاية animateScoreCounter

// تفعيل أشرطة النسب داخل مجموعة ظاهرة
function activateBarsInGroup(group) { // دالة تعبئة أشرطة النسب عند ظهور القسم
    group.querySelectorAll('.animated-fill').forEach((bar) => { // يمر على كل شريط داخل القسم
        bar.style.width = bar.dataset.fill || '100%'; // يمد عرض الشريط إلى النسبة المحددة له
    }); // نهاية المرور على الأشرطة
    if (group.id === 'achievements') { // إذا كان القسم هو قسم الإنجازات
        animateScoreCounter(); // يشغّل عداد درجة مقياس موهبة
    } // نهاية الشرط
} // نهاية activateBarsInGroup

// مراقبة ظهور الأقسام مرة واحدة فقط لعدم إرهاق المتصفح
const revealGroups = document.querySelectorAll('.reveal-group'); // جميع الأقسام والمقدمة
const groupObserver = new IntersectionObserver( // مراقب تقاطع العناصر مع نافذة العرض
    (entries) => { // قائمة العناصر التي تغيّرت رؤيتها
        entries.forEach((entry) => { // المرور على كل عنصر ظاهر
            if (entry.isIntersecting) { // إذا دخل العنصر نطاق الرؤية
                entry.target.classList.add('is-visible'); // يفعّل حركة ظهور عناصر القسم
                activateBarsInGroup(entry.target); // يفعّل الأشرطة والعداد إن وجدت
                groupObserver.unobserve(entry.target); // يوقف مراقبة هذا القسم بعد ظهوره
            } // نهاية الشرط
        }); // نهاية المرور
    }, // نهاية دالة المراقب
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' } // يبدأ الظهور عند دخول 8% من القسم
); // نهاية إنشاء IntersectionObserver

revealGroups.forEach((group) => groupObserver.observe(group)); // يبدأ مراقبة جميع الأقسام

// إظهار المقدمة فوراً عند التحميل
requestAnimationFrame(() => { // ينتظر الإطار التالي بعد التحميل الأولي
    const heroGroup = document.querySelector('.hero.reveal-group'); // قسم المقدمة
    if (heroGroup) { // إذا كان موجوداً
        heroGroup.classList.add('is-visible'); // يظهر المقدمة فوراً عند فتح الصفحة
    } // نهاية الشرط
}); // نهاية الإظهار الأولي

// مؤشر التقدم، تحديد القسم النشط، وزر العودة للأعلى عبر requestAnimationFrame
const progressBar = document.getElementById('readingProgress'); // شريط تقدم القراءة العلوي
const scrollTopBtn = document.getElementById('scrollTopBtn'); // زر العودة للأعلى
const sections = document.querySelectorAll('.doc-section'); // جميع أقسام المحتوى
const navLinks = document.querySelectorAll('.section-nav a'); // جميع روابط التنقل العلوية
let scrollTicking = false; // يضمن عدم تكرار الحساب أكثر من مرة في الإطار الواحد

function updateActiveSection() { // دالة تحديد القسم الظاهر حالياً في الشريط العلوي
    if (!prefs.highlightSection) return; // يتوقف إذا أوقف المستخدم هذه الميزة من الإعدادات
    const scrollPos = window.scrollY + 140; // نقطة مرجعية أسفل الشريط العلوي
    let currentId = ''; // معرّف القسم النشط

    sections.forEach((sec) => { // المرور على كل قسم
        if (scrollPos >= sec.offsetTop) { // إذا وصل التمرير إلى بداية هذا القسم أو تجاوزها
            currentId = sec.getAttribute('data-section-id'); // يسجله كقسم نشط
        } // نهاية الشرط
    }); // نهاية المرور على الأقسام

    navLinks.forEach((link) => { // تحديث روابط الشريط العلوي
        link.classList.toggle('is-active', link.dataset.nav === currentId); // يبرز الرابط المطابق للقسم النشط
    }); // نهاية تحديث الروابط
} // نهاية updateActiveSection

function handleScrollFrame() { // دالة تحديث مؤشر التقدم وزر الصعود عند التمرير
    const docHeight = document.documentElement.scrollHeight - window.innerHeight; // إجمالي مسافة التمرير الممكنة
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0; // النسبة المئوية للتمرير
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`; // تحديث عرض شريط التقدم

    scrollTopBtn.classList.toggle('is-visible', window.scrollY > 420); // إظهار زر العودة للأعلى بعد نزول 420px
    updateActiveSection(); // تحديث القسم النشط
    scrollTicking = false; // السماح بجدولة إطار تمرير جديد لاحقاً
} // نهاية handleScrollFrame

window.addEventListener('scroll', () => { // مستمع حدث التمرير في النافذة
    if (!scrollTicking) { // إذا لم يكن هناك إطار مجدول حالياً
        scrollTicking = true; // يقفل الجدولة المؤقتة
        requestAnimationFrame(handleScrollFrame); // يجدول التحديث مع إطار الشاشة القادم
    } // نهاية الشرط
}, { passive: true }); // مستمع غير معطّل لأداء التمرير

scrollTopBtn.addEventListener('click', () => { // عند النقر على زر العودة للأعلى
    window.scrollTo({ // تمرير لأعلى الصفحة
        top: 0, // النقطة صفر في الأعلى
        behavior: prefs.motion === 'none' ? 'auto' : 'smooth' // ناعم إلا إذا اختار بدون حركة
    }); // نهاية التمرير
}); // نهاية مستمع زر العودة للأعلى

// نسخ البريد والجوال
function showToast(msg) { // دالة إظهار رسالة الإشعار المؤقتة
    const toast = document.getElementById('toast'); // عنصر الإشعار
    toast.textContent = msg; // وضع نص الرسالة
    toast.classList.add('is-shown'); // إظهار الإشعار
    clearTimeout(showToast._t); // إلغاء أي مؤقت سابق لإخفاء الإشعار
    showToast._t = setTimeout(() => toast.classList.remove('is-shown'), 2200); // إخفاء الإشعار بعد 2.2 ثانية
} // نهاية showToast

document.querySelectorAll('[data-copy]').forEach((btn) => { // ربط أزرار النسخ
    btn.addEventListener('click', async () => { // عند النقر على زر النسخ
        const text = btn.dataset.copy; // النص المراد نسخه
        const label = btn.dataset.label; // اسم المعلومة لرسالة التأكيد
        try { // محاولة النسخ للحافظة
            await navigator.clipboard.writeText(text); // نسخ النص
            showToast(`تم نسخ ${label}`); // إشعار نجاح النسخ
        } catch { // في حال منع المتصفح النسخ التلقائي
            showToast(text); // عرض النص للمستخدم
        } // نهاية المحاولة
    }); // نهاية مستمع النقر
}); // نهاية ربط أزرار النسخ

applyPrefs(); // تطبيق الإعدادات فوراً عند تحميل الملف