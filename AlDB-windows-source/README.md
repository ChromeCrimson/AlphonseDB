# AlDB for Windows

This folder contains the Electron desktop edition of AlDB.

## Requirements

- Windows
- Node.js LTS
- An internet connection for installing packages and using online catalogue or account features

## Start the app

~~~powershell
npm ci
npm start
~~~

You can also run run-without-installing.bat from File Explorer; it installs dependencies if needed and starts the app.

## Build an installer

~~~powershell
npm run dist
~~~

The Windows installer and portable build are written to dist/. You can also run build-windows.bat. The generated files are intentionally excluded from version control.

## Local data

The library is saved in the Windows application data folder by default. In the app's Settings, use the library location controls to choose another folder. AlDB keeps rolling local backups in a backups folder next to the library.
