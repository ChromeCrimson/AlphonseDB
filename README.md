# AlphonseDB

<p align="center"><img src="assets/alphonsedb-logo.png" alt="AlphonseDB logo" width="160"></p>

**AlDB is an anime franchise tracker for keeping a watchlist organised around the story, not just a pile of separate entries.** Group a series with its seasons, films, OVAs and specials, then keep progress, ratings and notes together.

This repository contains the browser edition, a Windows desktop edition, and a PostgreSQL schema for a relational version of the data model.

## What you can do

- **Organise by franchise.** Keep connected seasons and related releases together, with franchise-level favourites and character notes.
- **Track your watch progress.** Record statuses and episode or part counts for individual entries, with notes and personal ratings.
- **See release information.** Use catalogue details such as formats, release dates, trailers, studios and airing information to understand what belongs next.
- **Connect your list.** The app includes AniList sign-in and list synchronisation features.
- **Choose how it looks.** The interface includes multiple colour themes and layouts for browsing a collection.
- **Keep your own copy.** The Windows app stores its library on your computer and supports backups and choosing a different data folder.

Some catalogue and account features need an internet connection and may depend on the external service being available. Integrations are optional.

## Editions

| Edition | Location | Notes |
| --- | --- | --- |
| Browser app | index.html | Single-file browser edition. Open it in a modern browser. |
| Windows app source | AlDB-windows-source/ | Electron desktop edition and Windows packaging scripts. |
| Database schema | schema.sql | PostgreSQL/Supabase-oriented relational schema; separate from the standalone browser app. |

The Windows edition opens its bundled app from AlDB-windows-source/app/index.html. The root index.html is the browser edition; they are related editions and are not interchangeable copies.

## Run the browser edition

1. Download or clone this repository.
2. Open index.html in a current desktop browser.
3. Allow an internet connection for catalogue lookups and optional online integrations.

## Build the Windows edition

You need Windows and a current Node.js LTS release. From PowerShell or Command Prompt:

~~~powershell
cd AlDB-windows-source
npm ci
npm start
~~~

To build the installer and portable app:

~~~powershell
npm run dist
~~~

The build outputs are written to AlDB-windows-source/dist/. They are generated locally and are intentionally not stored in the source repository. The supplied build-windows.bat script provides a double-click build option.

## Project layout

~~~text
.
├── index.html                         # Browser edition
├── schema.sql                         # PostgreSQL data model
├── assets/
│   ├── alphonsedb-logo.png            # Project artwork
│   ├── alphonsedb-logo.ico            # Project icon
│   └── kaiju-no-8-monster-5120x2880-21049.jpg
└── AlDB-windows-source/
    ├── app/index.html                 # Windows app interface
    ├── main.js                        # Electron main process
    ├── preload.js                     # Restricted app bridge
    ├── anilist.js                     # AniList integration
    ├── package.json
    └── build-windows.bat
~~~

## Data and privacy

The Windows edition keeps its library in the AlDB data folder on the computer by default. Its settings can point the library to another folder, and the app maintains rolling local backups. The app also has optional online integrations; when you use them, information is exchanged with the selected provider.

The browser edition runs as a local HTML app and may contact external services for catalogue data or integrations. Review the app and provider settings before connecting an account. Do not commit personal library exports, credentials, API secrets, or local configuration files.

See Data and privacy (docs/DATA_AND_PRIVACY.md) for more detail.

## Contributing

Bug reports, clear reproduction steps, and focused improvements are welcome. Read CONTRIBUTING.md before opening a pull request. The Windows app source lives in its own folder, while changes to the browser edition belong in the root index.html.

## Project notes

- This project is currently centred on a single-user local library; the SQL file describes a possible per-user relational model.
- The schema is a reference and is not required to run either edition.
- No open-source licence has been added yet. Ask the repository owner before reusing or redistributing the code.

## Credits

AlDB can connect with AniList. Anime catalogue information, artwork and provider services remain the property of their respective owners. AlDB is an independent project and is not affiliated with those services.
