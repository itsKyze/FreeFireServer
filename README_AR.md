# FreeFireServer - دليل التشغيل والإعداد الكامل

🌐 **اللغة / Language:** [English 🇬🇧](README.md) | **[العربية 🇸🇦](README_AR.md)**

---

> محاكي خادم **Free Fire** للتطوير والاختبار. يتكون من عدة خدمات صغيرة تعمل معاً لتقديم تجربة لعب كاملة.

---

## 📑 فهرس المحتويات

1. [تحذيرات أمنية مهمة](#-تحذيرات-أمنية-مهمة)
2. [المتطلبات الأساسية](#-المتطلبات-الأساسية)
3. [بنية المشروع](#-بنية-المشروع)
4. [الإعداد الأولي](#-الإعداد-الأولي)
5. [التشغيل السريع (Docker Compose)](#-التشغيل-السريع-docker-compose)
6. [المنافذ والخدمات](#-المنافذ-والخدمات)
7. [ملف الإعداد `.env`](#-ملف-الإعداد-env)
8. [النشر التلقائي عبر GitHub (CI/CD)](#-النشر-التلقائي-والدليل-الميداني-للخادم-production--cicd)
9. [ضبط العميل APK](#-ضبط-العميل-free-fire-apk)
10. [حل المشاكل الشائعة](#-حل-المشاكل-الشائعة)

---

## ⚠️ تحذيرات أمنية مهمة

**اقرأ هذا القسم جيداً قبل التشغيل:**

- **لا تُرسل كلمة سر `root` أو مفاتيح SSH أو محتوى ملف `.env` لأي شخص.**
- **لا تُرفع ملف `.env` إلى Git.** (هو مُستثنى في `.gitignore` افتراضياً.)
- غيّر جميع القيم الافتراضية التالية قبل الاستخدام العلني:
  - `MATCH_JWT_SECRET`
  - `POSTGRES_PASSWORD`
  - `APP_SECRET`
  - `OAUTH_STATE_SECRET`
  - كل كلمات مرور قواعد البيانات.
- استخدم حساباً غير `root` لتشغيل الخادم في بيئة الإنتاج.
- أغلق المنافذ غير المستخدمة في جدار الحماية (Firewall) الخاص بالخادم.
- إذا كنت تستخدم Discord OAuth، احفظ `DISCORD_CLIENT_ID` و `DISCORD_CLIENT_SECRET` في `.env` فقط.

---

## 📋 المتطلبات الأساسية

| المكون | الإصدار المطلوب | الغرض |
| :--- | :--- | :--- |
| **Node.js** | >= 16 (يفضل >= 20) | تشغيل خوادم اللعبة والمصادقة |
| **npm** | يأتي مع Node.js | تثبيت المكتبات |
| **Go** | >= 1.21 | بناء خادم المباريات (match-server) |
| **PostgreSQL** | 14+ | قاعدة البيانات (اختياري للتشغيل الأساسي) |
| **Redis** | 7+ | قناة الأحداث والـ Matchmaker (اختياري) |

> **ملاحظة:** يمكن تشغيل الخادم الأساسي بدون PostgreSQL و Redis باستخدام SQLite و Connect Stub.

---

## 🏗️ بنية المشروع

```text
FreeFireServer/
├── auth/                   # خدمات المصادقة (Connect + Login) - تحتاج إعدادات Discord
├── config/                 # ملفات الإعداد (default.js, items.json)
├── data/                   # قاعدة بيانات SQLite المحلية
├── docker/                 # Dockerfiles للخدمات
├── docs/                   # وثائق إضافية
├── match-server/           # خادم المباريات المكتوب بلغة Go (UDP)
├── migrations/             # ترحيلات قاعدة البيانات
├── protocol/               # ملفات البروتوكول والـ CSV
├── scripts/                # سكربتات مساعدة (connect_stub.js وغيرها)
├── src/                    # الكود الرئيسي للعبة
│   ├── apps/               # تطبيقات Express (live, login, main)
│   ├── db/                 # طبقة قاعدة البيانات
│   ├── handlers/           # معالجات أوامر اللعبة
│   ├── servers/            # نقاط دخول الخوادم
│   ├── tcp/                # بوابة TCP والـ Matchmaker
│   └── ...
└── docker-compose.yml      # نشر كامل ورسمي عبر Docker
```

---

## 🔧 الإعداد الأولي

### 1. تثبيت المكتبات

```bash
# في المجلد الرئيسي
npm install

# في مجلد المصادقة
(cd auth && npm install)
```

### 2. ضبط ملف `.env`

انسخ الملف الحالي وعدّله حسب بيئتك:

```bash
cp .env.example .env
# عدّل .env حسب الحاجة
```

> لا تُرفع `.env` أبداً إلى Git.

أهم المتغيرات التي يجب مراجعتها:

| المتغير | الوصف | مثال |
| :--- | :--- | :--- |
| `DEFAULT_REGION` | منطقة الخادم | `ME` (الشرق الأوسط) |
| `TCP_PUBLIC_HOST` | الـ IP العام لخادم TCP | `YOUR_SERVER_IP` |
| `MATCH_PUBLIC_HOST` | الـ IP العام لخادم المباريات | `YOUR_SERVER_IP` |
| `REALTIME_HOST` | الـ IP العام لقناة التزامن | `YOUR_SERVER_IP` |
| `DATABASE_URL` | رابط PostgreSQL | `postgres://user:password@localhost:5432/dbname` |
| `REDIS_URL` | رابط Redis | `redis://localhost:6379` |
| `MATCH_JWT_SECRET` | سر توقيع توكن المباراة | نص عشوائي طويل ومشفر |

### 3. بناء خادم المباريات

```bash
cd match-server
go build -o match-server .
```

---

## 🚀 التشغيل السريع (Docker Compose)

### تشغيل الخادم

```bash
# تشغيل الخادم بكافة خدماته بالخلفية
docker compose up -d
```

### عرض السجلات والـ Logs

```bash
# عرض سجلات المباشرة لجميع الخدمات
docker compose logs -f
```

### إيقاف الخادم

```bash
# إيقاف الخادم والحاويات
docker compose down
```

---

## 🌐 المنافذ والخدمات

| الخدمة | المنفذ | البروتوكول | الوصف |
| :--- | :--- | :--- | :--- |
| **LIVE Server** | `19134` | TCP/HTTP | يقدم `/live/ver.php` وإعدادات الإصدار |
| **LOGIN Server** | `19132` | TCP/HTTP | تسجيل الدخول وإنشاء الحسابات |
| **MAIN Server** | `19133` | TCP/HTTP | معظم أوامر اللعبة وواجهات API |
| **TCP Gateway** | `8084` أو `10300` | TCP | قناة الإشعارات والأوامر المستمرة |
| **MATCH Server** | `10100` | UDP | خادم المباريات الفعلي |
| **CONNECT Auth Stub** | `5000` | TCP/HTTP | محاكي مصادقة بسيط (Guest/Social) |
| **AUTH Login** | `25565` | TCP/HTTP | خادم المصادقة الكامل (اختياري) |

> استبدل `YOUR_SERVER_IP` بعنوان IP الخادم الخاص بك في كل الروابط.

### روابط الاختبار

بعد التشغيل، تأكد من أن هذه الروابط تعمل:

```text
http://YOUR_SERVER_IP:19134/live/ver.php
http://YOUR_SERVER_IP:5000/oauth/guest/register
```

---

## 🐳 النشر التلقائي والدليل الميداني للخادم (Production & CI/CD)

### 📌 إعدادات الخادم العامة:
* **منطقة الخادم (Server Region)**: الشرق الأوسط (`ME` / Middle East)
* **المسار الرسمي في السيرفر**: `/opt/FreeFireServer`

---

### 🔄 النشر التلقائي عبر GitHub Actions (CI/CD)

تم ضبط الخادم ليعمل بالنشر التلقائي التام بمجرد رفع الكود (`git push origin main`).

#### Secrets المطلوبة في GitHub (`Settings -> Secrets and variables -> Actions`):
1. **`VPS_HOST`**: عنوان الـ IP الخاص بسيرفرك (`YOUR_SERVER_IP`)
2. **`VPS_USER`**: اسم المستخدم بالسيرفر (مثل `root`)
3. **`VPS_SSH_KEY`**: مفتاح الـ SSH الخاص بسيرفرك (`cat ~/.ssh/id_ed25519`)

#### عند الرفع إلى `main`:
1. يبني GitHub صور الـ Docker الجديدة تلقائياً.
2. يتصل بالسيرفر عبر SSH في المسار `/opt/FreeFireServer`.
3. يسحب التحديثات ويعيد تشغيل الحاويات بسلاسة وبدون توقف.

---

### 🐳 النشر والتداول اليدوي عبر Docker

إذا أردت التحكم يدويًا على خادمك الخارجي:

```bash
# 1. الانتقال إلى مسار المشروع في السيرفر
cd /opt/FreeFireServer

# 2. تشغيل السيرفر بكافة خدماته
docker compose up -d

# 3. عرض السجلات المباشرة
docker compose logs -f

# 4. إيقاف السيرفر
docker compose down
```

---

## 📱 ضبط العميل (Free Fire APK)

لكي يتصل تطبيق اللعبة بخادمك، اضبط ملف `localConfig.json` داخل اللعبة كالآتي:

```json
{
  "verAddr": "http://YOUR_SERVER_IP:19134/live/"
}
```

> **ملاحظة:** استبدل `YOUR_SERVER_IP` بعنوان IP الخادم الفعلي الخاص بك.

### خطوات التثبيت والاختبار على المحاكي

1. افتح المحاكي (**LDPlayer**، **BlueStacks**، أو غيره).
2. ثبّت تطبيق اللعبة المعدّل بالرابط اعلاه.
3. افتح اللعبة واختبر تسجيل الدخول والمباريات مباشرة!

---

## 🛡️ إعدادات جدار الحماية (Firewall)

افتح هذه المنافذ في جدار حماية الخادم:

```text
19134/tcp   # LIVE
19132/tcp   # LOGIN
19133/tcp   # MAIN
8084/tcp    # TCP Gateway
5000/tcp    # CONNECT Auth
10100/udp   # MATCH Server
25565/tcp   # AUTH Login (اختياري)
```

على Ubuntu باستخدام `ufw`:

```bash
sudo ufw allow 19134,19132,19133,8084,5000,25565/tcp
sudo ufw allow 10100/udp
sudo ufw reload
```

---

## 🐛 حل المشاكل الشائعة

### 1. خدمة لا تبدأ أو تظهر خطأ `EADDRINUSE`

سبب: منفذ مستخدم بالفعل.
الحل: أوقف الحاويات السابقة أو العملية يدوياً:

```bash
# على Linux
fuser -k 19134/tcp
```

### 2. Settlement يتوقف فوراً

سبب: يحتاج إلى `DATABASE_URL` صحيح.
الحل: إما تشغيل PostgreSQL وتحديث `.env`، أو ترك `DATABASE_URL` فارغاً.

### 3. Matchmaker يتوقف فوراً

سبب: يحتاج إلى `REDIS_URL` صحيح.
الحل: إما تشغيل Redis وتحديث `.env`، أو ترك `REDIS_URL` فارغاً.

### 4. اللعبة لا تتصل بالخادم

تحقق من:
- عنوان IP في `.env` يطابق `YOUR_SERVER_IP`.
- جدار الحماية يسمح بالمنافذ المطلوبة.
- ملف `localConfig.json` في اللعبة يحتوي على `verAddr` الصحيح.

---

## 📚 وثائق إضافية

- `docs/deploy.md` - دليل النشر عبر Docker و GitHub Actions.
- `match-server/README.md` - تفاصيل خادم المباريات.
- `protocol/TCP_PROTOCOL.md` - بروتوكول TCP.
- `protocol/UDP_MATCH_PROTOCOL.md` - بروتوكول المباريات UDP.
