# لمّة جيمز - Lamma Games

## 1) الرفع على GitHub
ارفع كل الملفات في ريبو، وفعّل **Settings → Pages → Deploy from branch (main / root)**.

## 2) استقبال الطلبات (مرة واحدة)
1. أنشئ Google Sheet جديد → **Extensions → Apps Script** والصق `backend/Code.gs`.
2. عدّل `PRODUCTS_URL` لرابط `products.json` الخام في ريبوك.
3. **Project Settings → Script properties**: أضف `ADMIN_KEY` (كلمة سر طويلة). اختياري: `TG_TOKEN` و`TG_CHAT` لإشعارات تيليجرام.
4. **Deploy → New deployment → Web app** (Execute as: Me، Access: Anyone) وانسخ الرابط في `config.js` → `api`.
5. حط أرقام الدفع وأسعار الشحن في `config.js`.

كل طلب يوصلك إيميل (وتيليجرام لو فعلته) فيه بيانات العميل ورابط **تأكيد الدفع** ورابط **رفض**. الطلب يفضل «قيد التأكيد» لحد ما تضغط الرابط (أو تغيّر الحالة في الشيت). العميل يتابع من «تتبع طلبي».

## 3) إضافة لعبة جديدة (لـ Instinct)
- أنشئ `games/<id>/` وحط فيه: `front.jpg back.jpg right.jpg left.jpg top.jpg bottom.jpg`
- أضف عنصر في `products.json`: `id, name, price, size [عرض,ارتفاع,عمق], players, time, age, cards, desc, dir:"games/<id>/"`
- السعر في `products.json` فقط، والسيرفر بيتحقق منه.
