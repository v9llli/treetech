<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-en-horizontal-on-dark.svg">
  <img src="docs/logo-en-horizontal-on-light.svg" alt="TreeTech" width="320">
</picture>

### A farmer's spare seedling finds its ground with you
### شتلة زايدة عند مزارع، تلقى أرضها عندك

![React](https://img.shields.io/badge/React-19-3A4427?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3A5540?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-6B5A3E?logo=vite&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-A8A468?logo=greensock&logoColor=white)
![Languages](https://img.shields.io/badge/العربية%20%7C%20English-RTL%20%2B%20LTR-41342A)

[English](#english) · [العربية](#العربية)

<img src="docs/screenshots/home-en.jpg" alt="TreeTech home page in English">

</div>

---

## English

**Think about it:** every season, some seedlings grow beyond what their grower needs, while homes and farms wait for something green. TreeTech closes that distance: farmers list spare seedlings for free, and people find the ones that suit their city, space and water.

### The inspiration

TreeTech is inspired by the **Saudi Green Initiative**, launched by His Royal Highness Crown Prince Mohammed bin Salman in line with Saudi Vision 2030. We drew the idea from it in the hope of contributing to its goal of a greener Kingdom, helping move our beloved country's development forward, and supporting its national projects with whatever we can.

> **Front-end concept with sample data.** There is no server: anything you add or request stays in your own browser. This is an independent effort and is not officially affiliated with the Saudi Green Initiative or any government entity.

### Features

| | |
|---|---|
| 🔎 **Search and filter** | By name, city, planting place and water need. Filters live in the URL. |
| ⚡ **Instant search** | A header command palette (`⌘K` / `Ctrl K` / `/`) with live results, highlighting, preview and keyboard navigation. |
| 🌱 **What to plant?** | Three questions, suggestions from clear rules: climate, place and water. |
| 🗺️ **Map** | Listings at approximate locations on an illustrated map. |
| ➕ **Add a seedling** | Photo upload, live card preview and field-by-field validation. |
| 🌍 **Bilingual** | Arabic and English with fully mirrored layout and a circular reveal transition. |
| 🎬 **Motion** | A seedling that grows as you scroll, with reduced-motion support. |

### Screens

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/seedlings.jpg" alt="Seedling listings"><br><sub>Listings and filters</sub></td>
    <td width="50%"><img src="docs/screenshots/growth.jpg" alt="Scroll-driven growth story"><br><sub>Scroll-driven growth story</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/recommend.jpg" alt="Planting suggestions"><br><sub>What to plant?</sub></td>
    <td><img src="docs/screenshots/map.jpg" alt="Listings map"><br><sub>Map</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-ar.png" alt="Home on mobile, Arabic" width="30%">
  <img src="docs/screenshots/mobile-en.png" alt="Listings on mobile, English" width="30%">
  <img src="docs/screenshots/mobile-detail.png" alt="Seedling details on mobile" width="30%">
</p>

### Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev      # development server
npm test         # unit tests
npm run build    # production build in dist/
```

When deploying to static hosting, rewrite all routes to `index.html`.

### Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/seedlings` | Listings (`?state=loading`, `error` or `empty` previews each state) |
| `/seedlings/:id` | Details and request form |
| `/add` | Add a seedling |
| `/map` | Map |
| `/recommend` | What to plant? |
| anything else | 404 |

### Project structure

```
src/
├── pages/        one component per route
├── components/   shared UI and home sections
├── data/         sample data, filtering, recommendations, validation, storage
├── i18n/         all Arabic and English copy
├── lib/          motion setup and image resizing
└── styles/       design tokens and fonts
```

### Design

| Olive | Forest | Sage | Earth | Soil | Cream |
|---|---|---|---|---|---|
| `#3A4427` | `#3A5540` | `#A8A468` | `#6B5A3E` | `#41342A` | `#E2DDD3` |

Type: IBM Plex Sans Arabic, IBM Plex Sans and Share Tech (licences in `src/styles/fonts`).

---

<div dir="rtl">

## العربية

**تفكّر:** كم شتلة تنبت كل موسم وتزيد عن حاجة صاحبها، وكم بيتًا ومزرعة تنتظر شيئًا أخضر؟ **تري تك** تختصر المسافة: يعرض المزارعون شتلاتهم الزائدة مجانًا، ويجد الناس ما يناسب مدينتهم ومكانهم ومويتهم.

### مصدر الإلهام

استلهمنا فكرة تري تك من **مبادرة السعودية الخضراء**، التي أطلقها صاحب السمو الملكي الأمير محمد بن سلمان ولي العهد ضمن مستهدفات رؤية السعودية 2030. وغايتنا المساهمة في أهدافها، ودفع عجلة التنمية في بلادنا العزيزة، والمشاركة في مشاريعها الوطنية بما نستطيع.

> **مشروع واجهات تجريبي ببيانات وهمية.** ما فيه خادم: اللي تضيفه أو تطلبه يبقى في متصفحك. وهو جهد مستقل، غير تابع رسميًا لمبادرة السعودية الخضراء أو أي جهة حكومية.

### المزايا

- **بحث وفلترة** بالاسم والمدينة ومكان الزراعة واحتياج الماء.
- **بحث فوري** من الهيدر (`⌘K` أو `Ctrl K` أو `/`) بنتائج حية ومعاينة وتنقل بالكيبورد.
- **وش أزرع؟** ثلاثة أسئلة واقتراحات مبنية على قواعد واضحة.
- **خريطة** بمواقع تقريبية.
- **إضافة شتلة** بالصور ومعاينة مباشرة للبطاقة.
- **عربي وإنجليزي** مع انعكاس كامل لاتجاه الصفحة وانتقال دائري سلس.
- **شتلة تكبر مع التمرير**، مع دعم تقليل الحركة.

### التشغيل

</div>

```bash
npm install
npm run dev
```
