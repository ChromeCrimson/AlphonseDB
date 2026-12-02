<p align="center">
  <img src=".github/assets/aldb-readme-hero.svg" alt="AlphonseDB: every season, every special, one story" width="100%">
</p>

<h1 align="center">AlphonseDB</h1>
<p align="center"><strong>Your anime library, connected.</strong><br>Keep a franchise's seasons, films, OVAs and specials together, then follow your progress in one place.</p>

<p align="center">
  <a href="index.html"><img alt="Browse the browser edition source" src="https://img.shields.io/badge/BROWSE-Browser%20edition-7098ff?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="AlDB-windows-source/README.md"><img alt="Build the Windows app" src="https://img.shields.io/badge/BUILD-Windows%20app-ff8b72?style=for-the-badge&logo=windows11&logoColor=white"></a>
  <a href="schema.sql"><img alt="PostgreSQL schema" src="https://img.shields.io/badge/EXPLORE-Data%20model-55c99b?style=for-the-badge&logo=postgresql&logoColor=white"></a>
</p>
<p align="center">
  <img alt="Editions: browser and Windows" src="https://img.shields.io/badge/EDITIONS-Browser%20%2B%20Windows-222b43?style=flat-square">
  <a href="docs/DATA_AND_PRIVACY.md"><img alt="Local-first library — learn about your data" src="https://img.shields.io/badge/LOCAL--FIRST-Learn%20about%20your%20data-222b43?style=flat-square"></a>
  <a href="https://anilist.co/"><img alt="AniList integration" src="https://img.shields.io/badge/INTEGRATION-AniList-222b43?style=flat-square&logo=anilist&logoColor=02a9ff"></a>
</p>

<p align="center">
  <a href="#what-makes-aldb-different">Discover</a> ·
  <a href="#pick-your-edition">Choose an edition</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="#how-your-library-fits-together">Explore the model</a> ·
  <a href="#privacy-and-your-data">Privacy</a>
</p>

<p align="center">
  <a href="https://github.com/ChromeCrimson/AlphonseDB/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/ChromeCrimson/AlphonseDB?style=flat-square&color=8b83ff&label=STARS"></a>
  <a href="https://github.com/ChromeCrimson/AlphonseDB/network/members"><img alt="GitHub forks" src="https://img.shields.io/github/forks/ChromeCrimson/AlphonseDB?style=flat-square&color=ff927a&label=FORKS"></a>
  <a href="https://github.com/ChromeCrimson/AlphonseDB/commits/main"><img alt="Latest update" src="https://img.shields.io/github/last-commit/ChromeCrimson/AlphonseDB?style=flat-square&color=59cfae&label=UPDATED"></a>
  <img alt="Top language" src="https://img.shields.io/github/languages/top/ChromeCrimson/AlphonseDB?style=flat-square&color=77bfff&label=PRIMARY%20LANGUAGE">
</p>
<p align="center"><sub>HTML · CSS · JavaScript · Electron · PostgreSQL</sub></p>

---

## What makes AlDB different

Anime stories rarely fit into one entry. A franchise can grow across seasons, movies, OVAs, specials and new announcements. AlDB gives that whole story a home, so your progress and notes stay connected as the watchlist grows.

| 🧭 Follow the franchise | 📺 Keep your place | 🎨 Make it yours |
|:---|:---|:---|
| Group related releases under one franchise and browse them together. | Track a status and episode or part progress for each entry. | Browse with a choice of colour themes and collection views. |
| Keep favourites and character notes close to the series they belong to. | Add personal notes and ratings, then see the story as a whole. | Use the browser edition or keep a Windows app on your computer. |

### Built for a library that keeps growing

- **Franchise-first organisation** keeps connected entries together, instead of scattering every season across a separate list.
- **Release-aware details** help you understand the order and context of a series, from format and studio to release dates and airing information.
- **AniList connection** provides sign-in and list synchronisation features for users who want to connect an existing anime list.
- **Local library controls** in the Windows edition let you choose where your data lives and keep rolling backups.
- **A relational data model** is included for anyone exploring a database-backed direction.

Integrations and catalogue details can require an internet connection and may depend on the provider. They are optional.

## Pick your edition

|  | **Browser edition** | **Windows edition** |
|:---|:---|:---|
| **Open it** | After cloning or downloading, open [index.html](index.html) locally | Follow the [Windows build guide](AlDB-windows-source/README.md) |
| **Best for** | Trying AlDB quickly in a modern desktop browser | A dedicated desktop window and local file controls |
| **Setup** | No package installation | Windows + Node.js LTS |
| **Your starting point** | [Browser edition source](index.html) | [Windows setup guide](AlDB-windows-source/README.md) |

<details>
<summary><strong>What is included in the Windows app?</strong></summary>
<br>

The desktop edition wraps AlDB in Electron. Its interface is in AlDB-windows-source/app/index.html, while the main process handles the window, local storage, backups and provider requests. The preload bridge keeps desktop operations separate from the page interface.

</details>

## Get started

<details open>
<summary><strong>Option A — open the browser edition</strong></summary>
<br>

1. Download or clone this repository.
2. Open [index.html](index.html) in a current desktop browser.
3. Connect to the internet when you want to use catalogue lookups or an optional online integration.

The browser edition is a single HTML file, so you can explore it without installing the Windows app's build tools.

</details>

<details>
<summary><strong>Option B — run the Windows edition</strong></summary>
<br>

**You'll need:** Windows, [Node.js LTS](https://nodejs.org/) and an internet connection to install the packages.

From PowerShell or Command Prompt:

~~~powershell
cd AlDB-windows-source
npm ci
npm start
~~~

To create the installer and portable build:

~~~powershell
npm run dist
~~~

The build files appear in AlDB-windows-source/dist/. You can also double-click build-windows.bat to build, or run run-without-installing.bat for a quick launch.

For folder details and troubleshooting notes, see the [Windows setup guide](AlDB-windows-source/README.md).

</details>

## How your library fits together

AlDB's central idea is simple: **one franchise can hold many releases, and each release can have its own progress.**

~~~mermaid
flowchart TB
    A["Optional catalogue<br/>and AniList"] -.-> M["Seasons · films<br/>OVAs · specials"]
    F["Franchise"] --> M
    F --> C["Favourites<br/>and characters"]
    M --> P["Status<br/>and progress"]
    M --> R["Ratings<br/>and notes"]
    classDef main fill:#17233b,stroke:#789cff,color:#f4f7ff,stroke-width:2px
    classDef personal fill:#182b32,stroke:#55c99b,color:#effff8,stroke-width:2px
    classDef optional fill:#202239,stroke:#a891ff,color:#f4f0ff,stroke-width:2px
    class F,M main
    class P,R,C personal
    class A optional
~~~

<p align="center">
  <a href="https://gitdiagram.com/ChromeCrimson/AlphonseDB"><img alt="Explore the repository as an interactive code map" src="https://img.shields.io/badge/EXPLORE-Interactive%20code%20map-786bff?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

<details>
<summary><strong>Prefer a database view?</strong></summary>
<br>

The [PostgreSQL schema](schema.sql) sketches the same kind of structure in relational form:

- **Franchises** are the parent entries.
- **Media items** hold seasons and related releases.
- **User progress** stores per-entry status, watched count, notes and ratings.
- **Notification records and settings** support a future database-backed workflow.

The schema is a reference; neither current app edition needs a database server to run.

</details>

## Take a look around

<details>
<summary><strong>Repository map</strong></summary>
<br>

~~~text
.
├── index.html                         # Browser edition
├── schema.sql                         # PostgreSQL reference schema
├── assets/                            # Project icons and supplied artwork
├── docs/
│   ├── ARCHITECTURE.md                # How the editions fit together
│   └── DATA_AND_PRIVACY.md            # Storage and optional services
├── AlDB-windows-source/
│   ├── app/index.html                 # Windows app interface
│   ├── main.js                        # Electron main process
│   ├── preload.js                     # Restricted desktop bridge
│   ├── anilist.js                     # AniList list synchronisation
│   ├── package.json                   # App and build settings
│   └── build-windows.bat              # Windows build helper
├── CONTRIBUTING.md
└── SECURITY.md
~~~

</details>

## Privacy and your data

The Windows edition saves its library as a local JSON file in the app data folder by default. You can choose a different location in Settings, and the app maintains rolling local backups.

AlDB also includes optional online connections. AniList features require connecting an AniList account; the Windows app includes Google sign-in support for its private Drive app-data area. Review each provider's permission screen before connecting. External providers have their own privacy rules and service availability.

- [Read the data and privacy guide](docs/DATA_AND_PRIVACY.md)
- Don't commit personal library exports, credentials, API secrets or local configuration.
- Keep a separate backup of important data before moving or replacing a library folder.

## Help shape the project

Found something confusing or have an idea? Start with [Contributing](CONTRIBUTING.md). Clear bug reports include what you expected, what happened and the steps that led there.

The Windows build output and installed dependencies are generated on your computer, so they are intentionally excluded from the repository.

## Project notes

- The SQL schema is a reference for a possible relational model; it is not required to run either edition.
- No open-source licence has been added yet. Please ask the repository owner before reusing or redistributing the code.
- AlDB is an independent project. AniList and all catalogue artwork and services belong to their respective owners.

---

<p align="center"><sub>Made for keeping the whole story together — season by season. ✨</sub></p>
