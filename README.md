# C21 Agent App

Үл хөдлөх хөрөнгийн агентуудад зориулсан дотоод систем. Агент бүр өөрийн зар, харилцагч, үзлэг, хэлцлээ удирдана; менежер, админ бүх агентын мэдээллийг харна.

**Stack:** Node.js + Express + MongoDB (Mongoose) · React + Vite (веб) · Expo / React Native (гар утас)

## Боломжууд

- **Нэвтрэх, эрх:** JWT нэвтрэлт. Эрх: `agent` (зөвхөн өөрийн мэдээлэл), `manager` (бүгдийг харна), `admin` (агент нэмэх, засах). Анхны бүртгэл автоматаар админ болно.
- **Үл хөдлөх хөрөнгө:** худалдах/түрээслэх, төрөл, үнэ, талбай, өрөө, давхар, хаяг (дүүрэг, хороо), эзэмшигч, зураг, онцлог. Үнэ, төрөл, төлөвөөр шүүх, хайх.
- **Харилцагчид (lead):** худалдан авагч/худалдагч/түрээслэгч, төсөв, эх сурвалж, төлөв (шинэ → амжилттай), тэмдэглэлийн түүх.
- **Үзлэг:** зар + харилцагч + цаг товлох, төлөв, сэтгэгдэл.
- **Хэлцэл:** шат (санал → гэрээ → хаасан), дүн, шимтгэлийн хувь, шимтгэлийг автоматаар тооцно.
- **Хянах самбар:** энэ сарын хаасан хэлцэл, борлуулалт, шимтгэл, ойрын 7 хоногийн үзлэг, төлөв тус бүрийн тоо.

## Ажиллуулах

Шаардлага: Node.js 20+, MongoDB (локал, Docker, эсвэл MongoDB Atlas).

```bash
# 1. MongoDB асаах (Docker байгаа бол)
docker compose up -d

# 2. Тохиргоо
cp server/.env.example server/.env   # MONGODB_URI, JWT_SECRET-ээ солино

# 3. Сан суулгах
npm run install:all

# 4. (сонголттой) Туршилтын өгөгдөл
npm run seed     # admin@c21.mn / admin123, agent@c21.mn / agent123

# 5. Хоёр терминал дээр
npm run dev:server   # http://localhost:4000
npm run dev:client   # http://localhost:5173
```

Production: `npm run build && npm start` — сервер `client/dist`-ийг өөрөө үйлчилнэ (нэг порт).

MongoDB Atlas ашиглах бол `server/.env` дотор `MONGODB_URI=mongodb+srv://...` гэж тавина.

## Гар утасны апп (Expo Go)

`mobile/` хавтаст Expo (React Native) апп байгаа. Веб хувилбартай ижил серверт холбогдоно: самбар, үл хөдлөх, харилцагч (залгах, SMS, тэмдэглэл), үзлэг, хэлцэл.

1. Утсандаа **Expo Go** аппыг суулгана (App Store / Google Play).
2. Сервер асаалттай байна (`npm run dev:server`).
3. Компьютерийн Wi-Fi IP хаягийг олно: Windows дээр `ipconfig` → "IPv4 Address" (жишээ нь `192.168.1.5`).
4. Тохиргоо:
   ```bash
   cd mobile
   copy .env.example .env      # macOS/Linux: cp .env.example .env
   ```
   `mobile/.env` дотор `EXPO_PUBLIC_API_URL=http://192.168.1.5:4000` гэж өөрийн IP-г бичнэ.
5. Асаах:
   ```bash
   npm install
   npx expo start
   ```
6. Терминал дээр гарсан **QR кодыг** утсаараа уншуулна (Android: Expo Go доторх "Scan QR code", iPhone: камер).

Утас, компьютер **нэг Wi-Fi** сүлжээнд байх ёстой. Windows Firewall асуувал "Allow access" дарна. Холбогдохгүй бол `npx expo start --tunnel` гэж оролдоно.

## Тест

```bash
npm test
```

Тестүүд `mongodb-memory-server` ашиглана (анх ажиллахад MongoDB binary татна).

## API

Бүх `/api/*` (auth-аас бусад) `Authorization: Bearer <token>` шаардана.

| Method | Path | Тайлбар |
|---|---|---|
| POST | `/api/auth/register` | Анхны админ үүсгэх (зөвхөн хоосон DB дээр) |
| POST | `/api/auth/login` | Нэвтрэх → `{ token, user }` |
| GET/PATCH | `/api/auth/me` | Өөрийн профайл, нууц үг солих |
| GET/POST/PATCH | `/api/users` | Агентууд (manager харна, admin засна) |
| CRUD | `/api/properties` | `?q=&status=&listingType=&propertyType=&district=&minPrice=&maxPrice=&rooms=&page=&limit=` |
| CRUD | `/api/clients` | `?q=&status=&type=` · `POST /:id/notes` тэмдэглэл нэмэх |
| CRUD | `/api/showings` | `?status=&from=&to=` |
| CRUD | `/api/deals` | `?stage=` |
| GET | `/api/dashboard` | Статистик |

## Бүтэц

```
server/src/
  models/      User, Property, Client, Showing, Deal
  routes/      auth, users, crud (ерөнхий), properties, clients, showings, deals, dashboard
  middleware/  auth (JWT, эрх, агентаар шүүх), error
mobile/src/
  app/         Expo Router дэлгэцүүд: login, (tabs)/самбар, үл хөдлөх, харилцагч, үзлэг, хэлцэл, form/[resource], client/[id]
  components/  ResourceList, Fields, ui
  lib/         api, auth, resources (талбарын тохиргоо), labels
client/src/
  pages/       Login, Dashboard, Properties, Clients, Showings, Deals, Agents
  components/  ResourcePage (жагсаалт+шүүлтүүр+форм), ResourceForm, Modal
```
