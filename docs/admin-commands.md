# دليل أوامر إدارة الخادم ورتب اللاعبين (FreeFire Server Admin & Role Guide)

دليل شامل وتفصيلي لكافة رتب وصلاحيات اللاعبين في لعبة Free Fire، وما تفعله كل رتبة، وأوامر تطبيقها عبر **Docker** وقاعدة بيانات **PostgreSQL / MongoDB**.

---

## 🎖️ جدول تفصيلي لكافة رتب اللعبة (Game Roles System)

يعتمد محرك اللعبة (Unity) وبروتوكول السيرفر على نظام الـ **Bitmask**، حيث يمثل كل رقم صلاحية أو شارة محددة، ويمكن دمجها معاً:

| قيمة الرتبة | اسم الرتبة (Role) | الوظيفة والميزات داخل اللعبة |
| :---: | :--- | :--- |
| **`1`** | 🎮 **GM (Game Master)** | تفعيل صلاحيات مدير اللعبة، تجاوز بعض قيود السيرفر، وشارات إدارة المباريات. |
| **`2`** | 🏆 **Contestant** | شارة لاعب بطولات رسمي موثق (Esports Player Badge) تظهر في البروفايل. |
| **`4`** | 🔴 **Streamer** | إظهار **شعار التوثيق V Badge الذهبي** في البروفايل وقائمة الأصدقاء ورومات اللعب. |
| **`8`** | 📹 **Replay Master** | فتح ميزات تسجيل ومراجعة الإعادات (Replays) والمباريات بدقة متقدمة. |
| **`16`** | 🚪 **Room Master** | مسؤول ومستضيف الرومات المخصصة (Custom Rooms) مع صلاحيات تحكم إضافية. |
| **`32`** | 🤝 **Room Partner** | شريك الرومات الرسمية واستضافة الفعاليات مع إمكانية الدخول للرومات الممتلئة. |
| **`64`** | ⭐ **Personage** | حساب المشاهير والشخصيات البارزة (Influencer / Celebrity Badge). |
| **`128`** | 🏢 **Company / Staff** | حساب موظفي الشركة والمطورين الرسميين (Official Garena Staff). |
| **`256`** | 🛠️ **Preparation / Dev** | صلاحيات المطورين واختبار الخوادم التجريبية (Dev Test Permissions). |
| **`512`** | 🎨 **UGC Master** | منشئ المحتوى المتقدم وصلاحيات بناء خرائط Craftland ومشاركتها. |
| **`87`** | 🛡️ **Admin Combo** | رتبة الأدمن الشائعة (مجموع: GM + Contestant + Streamer + Room Master + Personage). |
| **`1023`** | 👑 **Master Owner (All-in-One)** | **أعلى وأقوى رتبة**: تفعيل كافة الرتب الـ 10 والشارات والـ V Badge وصلاحيات الـ Root معاً! |

---

## ⚡ 1. أوامر تعيين الرتب لحساب معين (Set Game Role)

### 👑 أ. رتبة Master Owner الكاملة (`1023` - أعلى رتبة):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '1023'::jsonb) WHERE account_id = 10000001;"
```

### 🛡️ ب. رتبة Admin Combo (`87`):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '87'::jsonb) WHERE account_id = 10000001;"
```

### 🔴 ج. رتبة Streamer & V Badge فقط (`4`):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '4'::jsonb) WHERE account_id = 10000001;"
```

### 🎮 د. رتبة Game Master فقط (`1`):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '1'::jsonb) WHERE account_id = 10000001;"
```

### 🚪 هـ. رتبة Room Master فقط (`16`):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '16'::jsonb) WHERE account_id = 10000001;"
```

### 🔄 و. تصفير الرتبة لحساب عادي (`0`):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '0'::jsonb) WHERE account_id = 10000001;"
```

---

## 🎨 2. تلوين الاسم وتنسيقات الرتب مع Role 1023

### 👑 أ. رتبة OWNER (OWNER أحمر + اسم أزرق):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET nickname = '[b][FF0000]OWNER [0000FF]EUXISS', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][FF0000]OWNER [0000FF]EUXISS\"') WHERE account_id = 10000001;"
```

### 🛡️ ب. رتبة ADMIN (ADMIN أصفر + اسم أخضر نيون):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET nickname = '[b][FFFF00]ADMIN [00F8B9]MALEK', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][FFFF00]ADMIN [00F8B9]MALEK\"') WHERE account_id = 10000002;"
```

### 💻 ج. رتبة DEV (DEV أرجواني + اسم سماوي):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET nickname = '[b][800080]DEV [00FFFF]PLAYER', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][800080]DEV [00FFFF]PLAYER\"') WHERE account_id = 10000001;"
```

### ⭐ د. رتبة VIP (VIP برتقالي + اسم أبيض):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET nickname = '[b][FFA500]VIP [FFFFFF]PLAYER', state = jsonb_set(COALESCE(state, '{}'::jsonb), '{nickname}', '\"[b][FFA500]VIP [FFFFFF]PLAYER\"') WHERE account_id = 10000001;"
```

---

## 💎 3. شحن الجواهر والذهب والمستوى (Diamonds, Gold & Level)

### 💎 إعطاء جواهر (Gems / Diamonds):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{gems}', '999999'::jsonb) WHERE account_id = 10000001;"
```

### 🪙 إعطاء ذهب (Gold):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{gold}', '999999'::jsonb) WHERE account_id = 10000001;"
```

### 🆙 رفع مستوى الحساب (Level 80):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET level = 80, state = jsonb_set(COALESCE(state, '{}'::jsonb), '{level}', '80'::jsonb) WHERE account_id = 10000001;"
```

---

## ✉️ 4. إدارة الإيميلات والمصادقة (Auth & Emails)

### 🔗 ربط إيميل بحساب معين:
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE auth.guests SET dc_email = 'user@gmail.com' WHERE uid = 10000001;"
```

### 🔍 عرض جميع الحسابات والإيميلات المسجلة:
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "SELECT a.account_id, a.nickname, (a.state->>'role') AS role, g.dc_email, g.dc_handle FROM accounts a LEFT JOIN auth.guests g ON g.uid = a.account_id;"
```

---

## 🚫 5. حظر وفك الحظر عن اللاعبين (Ban & Unban)

### ❌ حظر لاعب (Ban Account):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{banned}', 'true'::jsonb) WHERE account_id = 10000001;"
```

### ✅ فك الحظر عن لاعب (Unban Account):
```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET state = jsonb_set(COALESCE(state, '{}'::jsonb), '{banned}', 'false'::jsonb) WHERE account_id = 10000001;"
```

---

## 📋 6. جدول أكواد الألوان (Color Codes Cheatsheet)

| كود اللون (Hex) | المعاينة والاسم |
| :--- | :--- |
| `[00F8B9]` | 🟢 **أخضر نيون (Euxiss)** |
| `[FF0000]` | 🔴 **أحمر (Red)** |
| `[0000FF]` | 🔵 **أزرق (Blue)** |
| `[00FFFF]` | 💎 **سماوي (Cyan)** |
| `[FFFF00]` | 🟡 **أصفر (Yellow)** |
| `[FFA500]` | 🟠 **برتقالي (Orange)** |
| `[800080]` | 🟣 **أرجواني (Purple)** |
| `[FF1493]` | 🌸 **وردي (Pink)** |
| `[FFFFFF]` | ⚪ **أبيض (White)** |
| `[000000]` | ⚫ **أسود (Black)** |

---

## ⚡ 7. أمر الترقية الشامل (Ultimate All-in-One Command)

أمر واحد يقوم بـ:
1. تفعيل **شعار الـ V Badge الأصلي والرتبة 1023**.
2. تلوين الاسم إلى **OWNER EUXISS**.
3. شحن **999,999 جوهرة** و **999,999 ذهب**.
4. رفع المستوى إلى **80**.

```bash
docker compose exec -T postgres psql -U euxisstech24 -d euxissdev -c "UPDATE accounts SET level = 80, nickname = '[b][FF0000]OWNER [0000FF]EUXISS', state = jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(COALESCE(state, '{}'::jsonb), '{role}', '1023'::jsonb), '{nickname}', '\"[b][FF0000]OWNER [0000FF]EUXISS\"'), '{gems}', '999999'::jsonb), '{gold}', '999999'::jsonb), '{level}', '80'::jsonb) WHERE account_id = 10000001;"
```
