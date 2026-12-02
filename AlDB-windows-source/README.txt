AlDB for Windows
======================
1. Install Node.js LTS from https://nodejs.org (one time).
2. Double-click build-windows.bat. It downloads what it needs (a few minutes) and creates
   dist\AlDB Setup 1.0.0.exe. Run that to install; you get a desktop shortcut.
   (Or double-click run-without-installing.bat to just try it.)

Where your data lives: %APPDATA%\AlphonseDB\alphonsedb.json, with a rolling backup roughly hourly
in the backups folder next to it. Settings > "Where your library is saved" can move it, for
example into OneDrive or Dropbox.

To update the app later, replace app\index.html with the newest index.html and run build-windows.bat again.
Your data is not touched.
