# Contributing to AlDB

Thanks for taking the time to improve AlDB. Bug reports and small, well-explained changes are useful.

## Before making a change

1. Check the existing README and open issues so the change fits the project.
2. Keep changes focused. The browser edition is the root index.html; the Windows Electron edition is in AlDB-windows-source/.
3. For a larger change, open an issue first to discuss the approach.

## Local setup

For the browser edition, open index.html in a modern desktop browser.

For the Windows edition, install Node.js LTS, then run:

~~~powershell
cd AlDB-windows-source
npm ci
npm start
~~~

The build command is npm run dist. Build output is generated under dist/ and should not be committed.

## Pull requests

- Explain what changed and why.
- Include clear steps to reproduce a bug or review a visible change.
- Keep credentials, personal library data, generated installers and node_modules out of commits.
- Update the documentation when behaviour or setup steps change.

There is no automated test script configured at this time. Mention any checks you performed in the pull request description.
