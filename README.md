<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/logo-light.svg">
    <img src="docs/assets/logo-dark.svg" height="40" alt="" align="center">
  </picture>
  GeoSynapse
</h1>

[![Original demo](https://img.shields.io/badge/Original-demo-000000?logo=googlechrome&logoColor=white)](https://aumgupta.github.io/GeoZest/)
[![Source repository](https://img.shields.io/badge/source-private-8250df?logo=github)](https://github.com/Roxo7777/GeoSynapse)
[![License](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)
[![Upstream project](https://img.shields.io/badge/upstream-GeoZest-1f6feb)](https://github.com/AumGupta/GeoZest)

<p>
  <img src="docs/assets/preview-desktop.gif" width="65%" alt="GeoZest on desktop: the globe, map views and a quiz">
  <img src="docs/assets/preview-mobile.gif" width="25.3%" alt="GeoZest on a phone: a Locate quiz">
</p>

GeoSynapse is a private, independently maintained fork of [GeoZest by AumGupta](https://github.com/AumGupta/GeoZest). Explore countries on a 3D globe, hear native pronunciations, and quiz yourself on maps, flags, capitals, languages, currencies and borders. The inherited in-app interface still carries the GeoZest name.

**Live demo:** [Original GeoZest demo](https://aumgupta.github.io/GeoZest/). GitHub Pages is not enabled for this private fork because the current GitHub plan does not support Pages for it; run GeoSynapse locally using the instructions below.

</div>

## Features

- Opens on a 3D globe facing your location.
- Four map views: Globe, Geoid (EGM96 heights), Equal Earth and Mercator, with smooth morphs between them.
- Country cards with population, area, languages, currency, borders and a fun fact.
- Native pronunciations of country names, capitals and languages, with IPA.
- Seven quiz modes: Locate, Identify, Capitals, Flags, Languages, Currencies and Neighbors, for the whole world, any mix of continents, or every island in the world, with or without small islands and territories.
- State quizzes for India, the United States, Russia, China, Brazil, Canada, Australia and Mexico: Locate, Identify, Capitals and Neighbors, with capitals and regional zones for every state, province and territory. State/province Flags quizzes are available where regional flag artwork exists (the United States, Russia, Brazil, Canada, Australia and Mexico). Each country loads only when you pick it.
- No giveaway questions. If an answer contains the country's name, the wrong options are made just as convincing.
- A daily challenge, XP levels, mastery by region and 15 achievements with bronze, silver and gold tiers.
- Light and dark themes, km or miles, a blank-map mode without labels and a reduce-motion option.
- Works on phone and desktop, no sign-up. Progress is saved in the browser and can be backed up to a file.
- Installable as an app from the browser, and works offline once loaded.

## How scoring works?

### XP in a quiz

Everything is counted in **XP**, the same points that fill up your level.

- A correct answer earns **10 XP**. A wrong answer earns 0.
- **Speed bonus:** with the timer on, you get up to **5 extra XP** for answering fast. The bonus shrinks as the countdown runs and is gone at zero.
- **Streak bonus:** every correct answer in a row adds **10%** to the next one, up to double XP after 10 in a row. A wrong answer resets the streak.

For example, answering with 12 of 15 seconds left as your fourth correct answer in a row gives (10 + 4) × 1.3 = **18 XP**.

### Bonuses and levels

At the end of a quiz you also get **10 XP** for finishing, **25 XP** for a perfect round and **50 XP** for the daily challenge.

Each level needs 100 XP more than the one before: 100 XP to reach level 2, 200 more to reach level 3, and so on.

### Mastery

- A country counts as **mastered** in a mode when your latest answer about it was right. Get it wrong later and it drops out again.
- **Mastery %** shows how much of each region you have mastered in each mode.
- **Known** counts the countries you have mastered in at least one mode.

### Which questions you get?

Questions are picked to help you learn. Countries you got wrong come back more often, new ones come up normally, and ones you already know show up less.

### Daily challenge and streaks

- The **Daily challenge** is a new task each day, the same for everyone, like "Recognise 6 flags in Africa". You can play it once a day, and finishing it earns a **50 XP bonus**.
- Your **day streak** counts the days in a row on which you finished at least one quiz.

## How your progress is saved?

- Everything is saved **in your browser only**, using local storage. There is no account, no server and no tracking, so nothing about you leaves your device.
- It saves after every answer, so closing the tab mid-quiz loses nothing.
- What is saved: your XP, your last answer for each country in each mode, achievements, days played, daily results, your last 50 quizzes and your settings.
- Progress stays in the browser and device you played on. It does not sync to other devices, and clearing your browser's site data erases it.
- To move it to another device, open **Settings > Progress > Back up** to download a file, then use **Restore** on the other device.
- To start over, open your level (top right), tap the gear for **Settings**, then use **Progress > Reset**. Your settings are kept.
- The offline cache only stores the app's own files, never your progress.

### Run locally

The app is static, but it loads pronunciation clips with `fetch`, so serve it rather than opening the file directly.

```
git clone https://github.com/Roxo7777/GeoSynapse.git
cd GeoSynapse
npm start
```

Any static server works too, for example `python3 -m http.server`.

### Rebuild the data

`data/geo.js` is already included. To regenerate it from the source packages:

```
npm install
npm run build:data
```

### How to contribute?

1. This repository is private; contributors need access from `Roxo7777`.
2. Clone it and create a feature branch:

   ```
   git clone https://github.com/Roxo7777/GeoSynapse.git
   cd GeoSynapse
   git switch -c my-change
   ```
3. Run it locally and test on both phone and desktop sizes.
4. Submit a Pull Request to `Roxo7777/GeoSynapse`. For changes to the original project, contribute separately at [AumGupta/GeoZest](https://github.com/AumGupta/GeoZest).

## Data & Credits

- Borders: [Natural Earth](https://www.naturalearthdata.com/) via [world-atlas](https://github.com/topojson/world-atlas). India's boundaries in Jammu and Kashmir and Ladakh follow India's official map, taken from Natural Earth's India point-of-view edition (`npm run build:pov`); all other borders are Natural Earth's defaults.
- States and provinces: [Natural Earth](https://www.naturalearthdata.com/) admin-1 (names, capitals and zones in `scripts/states-config.js`), with Jammu and Kashmir and Ladakh drawn as on India's official map. Rebuilt with `npm run build:states <admin-1 geojson> <India point-of-view geojson>`.
- Vatican City outline: [geoBoundaries](https://www.geoboundaries.org/) (gbOpen), since it is too small to survive the simplified Natural Earth data.
- Country details: [world-countries](https://github.com/mledoze/countries).
- Capitals: [SimpleMaps World Cities](https://simplemaps.com/data/world-cities) (CC BY 4.0).
- Population: [World Bank](https://data.worldbank.org/indicator/SP.POP.TOTL), latest year per country.
- Geoid: EGM96.
- Country flags: Wikimedia Commons. Regional flags: Wikimedia Commons, [hayleox/flags](https://github.com/hayleox/flags) and [russian-flags/regions](https://github.com/russian-flags/regions); source files and license notes are listed in [`data/SUBFLAGS_CREDITS.md`](data/SUBFLAGS_CREDITS.md). Regenerate the bundle with `npm run build:subflags` after installing the dev dependencies.
- Fonts: [Inter](https://rsms.me/inter/), [Geist Mono](https://vercel.com/font) and [Source Serif 4](https://github.com/adobe-fonts/source-serif), all under the SIL Open Font License, bundled so the app looks the same on every device.
- Pronunciation: AI4Bharat Indic-TTS, Kokoro, Piper, Mimic 3, Coqui and Meta MMS voices, with eSpeak NG as a fallback. IPA from eSpeak NG.

## License

GeoSynapse retains the upstream project's [GNU General Public License v3.0 (GPL-3.0)](LICENSE).

## Support & Feedback

For suggestions, feature requests, or bug reports about this fork, use [GeoSynapse issues](https://github.com/Roxo7777/GeoSynapse/issues) (GitHub access is required while the repository is private). For the upstream project, use [GeoZest issues](https://github.com/AumGupta/GeoZest/issues).

To support the original author, visit [AumGupta's GitHub Sponsors page](https://github.com/sponsors/AumGupta).
