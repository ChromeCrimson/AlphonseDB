const { app, BrowserWindow, ipcMain, dialog, shell, session, Menu, safeStorage } = require('electron');
const _fs0 = require('fs'), _p0 = require('path'); // graphics-card acceleration can only be changed before the app starts
for (const d of ['AlphonseDB', 'AlDB']) { try { if (JSON.parse(_fs0.readFileSync(_p0.join(app.getPath('appData'), d, 'config.json'), 'utf8')).hw === false) { app.disableHardwareAcceleration(); break; } } catch {} }
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');

app.setAppUserModelId('com.alphonsedb.app'); // needed for Windows notifications
// Keep using the folder from when the app was called AlphonseDB, so existing libraries are found after the rename.
{ const old = path.join(app.getPath('appData'), 'AlphonseDB'); if (fs.existsSync(old)) app.setPath('userData', old); }
if (!app.requestSingleInstanceLock()) app.quit();

const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
let cfg = {};
const loadCfg = () => { try { cfg = JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch { cfg = {}; } };
const saveCfg = () => { fs.mkdirSync(path.dirname(cfgFile()), { recursive: true }); fs.writeFileSync(cfgFile(), JSON.stringify(cfg)); };
const dataDir = () => (cfg.dataDir && fs.existsSync(cfg.dataDir)) ? cfg.dataDir : app.getPath('userData');
const dataFile = () => path.join(dataDir(), 'alphonsedb.json');
const backupDir = () => path.join(dataDir(), 'backups');

// ---- storage: one JSON file, written atomically, with rolling backups ----
let lastText = null, lastBackup = 0;
function readData() { try { return fs.readFileSync(dataFile(), 'utf8'); } catch { return null; } }
function backup(oldText) {
  if (!oldText || Date.now() - lastBackup < 60 * 60 * 1000) return; // at most one per hour
  try {
    fs.mkdirSync(backupDir(), { recursive: true });
    const d = new Date(), p = n => String(n).padStart(2, '0');
    fs.writeFileSync(path.join(backupDir(), `alphonsedb-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.json`), oldText);
    lastBackup = Date.now();
    const all = fs.readdirSync(backupDir()).filter(f => f.endsWith('.json')).sort();
    all.slice(0, Math.max(0, all.length - 20)).forEach(f => { try { fs.unlinkSync(path.join(backupDir(), f)); } catch {} });
  } catch {}
}
function writeData(text) {
  if (text === lastText) return;
  try {
    fs.mkdirSync(dataDir(), { recursive: true });
    const old = lastText ?? readData();
    if (old && old !== text) backup(old);
    const tmp = dataFile() + '.tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, dataFile());
    lastText = text;
  } catch (e) { dialog.showErrorBox('AlDB could not save', String(e.message || e)); }
}

ipcMain.on('db:load', e => { lastText = readData(); e.returnValue = lastText; });
ipcMain.on('db:save', (e, text) => writeData(text));
ipcMain.on('db:info', e => { e.returnValue = { file: dataFile(), dir: dataDir(), backups: backupDir(), custom: !!cfg.dataDir }; });
ipcMain.on('db:open', (e, which) => shell.openPath(which === 'backups' ? (fs.mkdirSync(backupDir(), { recursive: true }), backupDir()) : dataDir()));
ipcMain.handle('db:pickDir', async () => {
  const r = await dialog.showOpenDialog({ title: 'Choose where AlDB keeps its data', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return false;
  const target = r.filePaths[0], existing = path.join(target, 'alphonsedb.json');
  const current = readData();
  if (!fs.existsSync(existing) && current) fs.writeFileSync(existing, current); // move your library along
  else if (fs.existsSync(existing)) {
    const c = await dialog.showMessageBox({ type: 'question', buttons: ['Use the file in that folder', 'Cancel'], defaultId: 1, cancelId: 1,
      message: 'That folder already has an AlDB library.', detail: 'AlDB will use it. Your current library stays where it is.' });
    if (c.response !== 0) return false;
  }
  cfg.dataDir = target; saveCfg(); app.relaunch(); app.exit(0); return true;
});
ipcMain.on('win:ctl', (e, action) => { // our own title-bar buttons
  const w = BrowserWindow.fromWebContents(e.sender); if (!w) return;
  if (action === 'min') w.minimize(); else if (action === 'max') (w.isMaximized() ? w.unmaximize() : w.maximize()); else if (action === 'close') w.close();
});
ipcMain.on('win:ismax', e => { const w = BrowserWindow.fromWebContents(e.sender); e.returnValue = !!w && w.isMaximized(); });
ipcMain.on('db:resetDir', () => { delete cfg.dataDir; saveCfg(); app.relaunch(); app.exit(0); });

function create() {
  const win = new BrowserWindow({ width: 1320, height: 880, minWidth: 420, minHeight: 600, backgroundColor: '#0b1017', title: 'AlDB', icon: path.join(__dirname, 'icon.ico'), autoHideMenuBar: true, frame: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  Menu.setApplicationMenu(null);
  const tell = () => { if (!win.isDestroyed()) win.webContents.send('win:state', win.isMaximized()); };
  win.on('maximize', tell); win.on('unmaximize', tell); win.on('enter-full-screen', tell); win.on('leave-full-screen', tell);
  win.webContents.on('context-menu', (e, p) => { // cut / copy / paste in text boxes (Electron has none by default)
    const t = p.isEditable ? [{ role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { type: 'separator' }, { role: 'selectAll' }] : p.selectionText ? [{ role: 'copy' }] : null;
    if (t) Menu.buildFromTemplate(t).popup({ window: win });
  });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') win.setFullScreen(!win.isFullScreen()); if (i.type === 'keyDown' && i.key === 'F12' && i.control) win.webContents.toggleDevTools(); });
  return win;
}


/* ---- Google sign-in (system browser + loopback redirect + PKCE; the refresh token keeps you signed in) ---- */
const G_SCOPE = 'https://www.googleapis.com/auth/drive.appdata openid email';
async function gToken(params) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params).toString() });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { error: j.error_description || j.error || ('Google error ' + r.status), code: j.error };
  let email = ''; try { email = JSON.parse(Buffer.from(String(j.id_token || '').split('.')[1] || '', 'base64').toString()).email || ''; } catch {}
  return { access: j.access_token, refresh: j.refresh_token || '', expires: j.expires_in || 3600, email };
}
ipcMain.handle('google:signin', (e, { clientId, secret }) => new Promise(resolve => {
  const verifier = crypto.randomBytes(48).toString('base64url'), challenge = crypto.createHash('sha256').update(verifier).digest('base64url'), state = crypto.randomBytes(12).toString('hex');
  let done = false, timer;
  const finish = (v) => { if (done) return; done = true; clearTimeout(timer); try { srv.close(); } catch {} resolve(v); };
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1'); if (u.pathname !== '/') { res.writeHead(404); return res.end(); }
    const page = (t, s) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(`<!doctype html><meta charset=utf-8><title>AlDB</title><body style="font:16px system-ui;background:#0b1017;color:#e4eaf4;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h2 style="margin:0 0 8px">${t}</h2><p style="color:#8a97ad">${s}</p></div>`); };
    if (u.searchParams.get('state') !== state || !u.searchParams.get('code')) { page('Sign-in cancelled', 'You can close this tab and go back to AlDB.'); return finish({ error: u.searchParams.get('error') || 'Sign-in was cancelled.' }); }
    page('You’re signed in', 'You can close this tab and go back to AlDB.');
    const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
    finish(await gToken({ code: u.searchParams.get('code'), client_id: clientId, client_secret: secret || '', redirect_uri: 'http://127.0.0.1:' + srv.address().port, grant_type: 'authorization_code', code_verifier: verifier }));
  });
  srv.on('error', err => finish({ error: err.message }));
  srv.listen(0, '127.0.0.1', () => {
    const q = new URLSearchParams({ client_id: clientId, redirect_uri: 'http://127.0.0.1:' + srv.address().port, response_type: 'code', scope: G_SCOPE, code_challenge: challenge, code_challenge_method: 'S256', access_type: 'offline', prompt: 'consent', state });
    shell.openExternal('https://accounts.google.com/o/oauth2/v2/auth?' + q);
    timer = setTimeout(() => finish({ error: 'Sign-in timed out. Try again.' }), 4 * 60 * 1000);
  });
}));
ipcMain.on('hw:get', e => { e.returnValue = cfg.hw !== false; });
ipcMain.on('hw:set', (e, on) => { cfg.hw = !!on; saveCfg(); app.relaunch(); app.exit(0); });
ipcMain.on('google:defaults', e => { // optional google.json ({"clientId":"…","secret":"…"}) in the app's data folder gives a one-button sign-in on this PC
  for (const f of [path.join(app.getPath('userData'), 'google.json'), path.join(path.dirname(process.execPath), 'google.json')]) { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j.clientId) { e.returnValue = { clientId: String(j.clientId), secret: String(j.secret || '') }; return; } } catch {} }
  e.returnValue = { clientId: '', secret: '' };
});
ipcMain.handle('google:refresh', (e, { clientId, secret, refresh }) => gToken({ client_id: clientId, client_secret: secret || '', refresh_token: refresh, grant_type: 'refresh_token' }));

/* ---- AniList sync (the token stays in this process; the page asks us to run queries) ----
   Setup: at https://anilist.co/settings/developer create a client with the redirect URL  http://127.0.0.1:47821/
   AniList has no PKCE / refresh tokens: sign-in uses its implicit grant, and the token lasts about a year. */
const AL_PORT = 47821;
const alSet = t => {
  if (t) cfg.al = { tok: safeStorage.isEncryptionAvailable() ? 'e:' + safeStorage.encryptString(t.token).toString('base64') : 'p:' + t.token, id: t.id, name: t.name, exp: t.exp };
  else delete cfg.al;
  saveCfg();
};
const alToken = () => { const s = cfg.al && cfg.al.tok; if (!s) return ''; try { return s.startsWith('e:') ? safeStorage.decryptString(Buffer.from(s.slice(2), 'base64')) : s.slice(2); } catch { return ''; } };
async function alQuery(query, variables) {
  const token = alToken();
  try {
    const r = await fetch('https://graphql.anilist.co', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({ query, variables }) });
    if (r.status === 429) return { error: 'AniList says slow down.', status: 429, retryAfter: Number(r.headers.get('retry-after')) || 60 };
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { alSet(null); return { error: 'AniList sign-in expired. Sign in again.', status: 401 }; }
    if (!r.ok || j.errors) return { error: (j.errors && j.errors[0] && j.errors[0].message) || ('AniList error ' + r.status), status: r.status };
    return { data: j.data };
  } catch (err) { return { error: 'Could not reach AniList: ' + err.message }; }
}
ipcMain.on('anilist:status', e => {
  const a = cfg.al, ok = !!(a && alToken() && (!a.exp || a.exp > Date.now()));
  e.returnValue = ok ? { signedIn: true, id: a.id, name: a.name, exp: a.exp } : { signedIn: false };
});
ipcMain.on('anilist:signout', e => { alSet(null); e.returnValue = true; });
ipcMain.handle('anilist:query', (e, { query, variables }) => alQuery(query, variables));
ipcMain.handle('anilist:signin', (e, { clientId }) => new Promise(resolve => {
  let done = false, timer;
  const finish = v => { if (done) return; done = true; clearTimeout(timer); try { srv.close(); } catch {} resolve(v); };
  const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/') { // AniList puts the token after the #, which only the page can see, so the page forwards it to /token
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<!doctype html><meta charset=utf-8><title>AlDB</title><body style="font:16px system-ui;background:#0b1017;color:#e4eaf4;display:grid;place-items:center;height:100vh;margin:0"><div style="text-align:center"><h2 id=m style="margin:0 0 8px">Finishing sign-in…</h2><p style="color:#8a97ad">You can close this tab afterwards.</p></div><script>fetch("/token?"+location.hash.slice(1)).then(r=>r.text()).then(t=>{document.getElementById("m").textContent=t}).catch(()=>{document.getElementById("m").textContent="Something went wrong"})</script>');
    }
    if (u.pathname === '/token') {
      const token = u.searchParams.get('access_token');
      if (!token) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Sign-in cancelled'); return finish({ error: 'Sign-in was cancelled.' }); }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('You’re signed in');
      const exp = Date.now() + (Number(u.searchParams.get('expires_in')) || 31536000) * 1000;
      alSet({ token, exp });
      const v = await alQuery('query{Viewer{id name}}');
      if (v.error) { alSet(null); return finish(v); }
      alSet({ token, exp, id: v.data.Viewer.id, name: v.data.Viewer.name });
      const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
      return finish({ id: v.data.Viewer.id, name: v.data.Viewer.name });
    }
    res.writeHead(404); res.end();
  });
  srv.on('error', err => finish({ error: err.code === 'EADDRINUSE' ? 'Port ' + AL_PORT + ' is in use. Close whatever is using it and try again.' : err.message }));
  srv.listen(AL_PORT, '127.0.0.1', () => {
    shell.openExternal('https://anilist.co/api/v2/oauth/authorize?' + new URLSearchParams({ client_id: String(clientId), response_type: 'token' }));
    timer = setTimeout(() => finish({ error: 'Sign-in timed out. Try again.' }), 4 * 60 * 1000);
  });
}));

app.whenReady().then(() => {
  loadCfg();
  // The page runs from a local file, so let it read AniList / OMDb / GitHub answers (including rate-limit errors) like a normal app would.
  session.defaultSession.webRequest.onHeadersReceived((d, cb) => {
    const h = { ...d.responseHeaders };
    for (const k of Object.keys(h)) if (/^access-control-/i.test(k)) delete h[k];
    h['Access-Control-Allow-Origin'] = ['*']; h['Access-Control-Allow-Headers'] = ['*']; h['Access-Control-Allow-Methods'] = ['GET,POST,PATCH,PUT,DELETE,OPTIONS'];
    cb({ responseHeaders: h });
  });
  create();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
});
app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
app.on('window-all-closed', () => app.quit());
