const { app, BrowserWindow, ipcMain } = require('electron');
const http = require('http'), fs = require('fs'), path = require('path');

let win, token = null, tokenExp = 0;
const cfgFile = () => path.join(app.getPath('userData'), 'config.json');
const readCfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch { return {}; } };

// Lokalny serwer: embedy YouTube wymagaja prawdziwego http origin (nie file://)
function serve() {
  return new Promise(res => {
    const html = fs.readFileSync(path.join(__dirname, 'renderer', 'index.html'));
    const s = http.createServer((_, r) => { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(html); });
    s.listen(0, '127.0.0.1', () => res(s.address().port));
  });
}

async function getToken() {
  if (token && Date.now() < tokenExp) return token;
  const { id, secret } = readCfg();
  if (!id || !secret) throw new Error('Wpisz client_id i secret SoundClouda w ustawieniach (⚙)');
  const r = await fetch('https://secure.soundcloud.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json',
      Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64') },
    body: 'grant_type=client_credentials'
  });
  if (!r.ok) throw new Error('SoundCloud: odmowa tokenu (' + r.status + ')');
  const j = await r.json();
  token = j.access_token; tokenExp = Date.now() + (j.expires_in - 60) * 1000;
  return token;
}
const sc = async url => {
  const r = await fetch(url, { headers: { Authorization: 'OAuth ' + await getToken(), Accept: 'application/json' } });
  if (!r.ok) throw new Error('SoundCloud API: ' + r.status);
  return r.json();
};

ipcMain.handle('cfg:get', () => readCfg());
ipcMain.handle('cfg:set', (_, c) => { fs.writeFileSync(cfgFile(), JSON.stringify(c)); token = null; return true; });
ipcMain.handle('sc:search', async (_, q) => {
  const t = await sc('https://api.soundcloud.com/tracks?limit=20&access=playable&q=' + encodeURIComponent(q));
  return t.map(x => ({ id: x.id, title: x.title, user: x.user && x.user.username || '' }));
});
ipcMain.handle('sc:stream', async (_, id) => {
  const s = await sc('https://api.soundcloud.com/tracks/' + id + '/streams');
  const u = s.http_mp3_128_url || s.hls_mp3_128_url;
  if (!u) throw new Error('Brak streamu dla tego utworu');
  return u;
});
ipcMain.on('win', (e, a) => {
  if (!win) return;
  if (a === 'close') win.close();
  else if (a === 'min') win.minimize();
  else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
});

app.whenReady().then(async () => {
  const port = await serve();
  win = new BrowserWindow({
    width: 560, height: 780, minWidth: 420, minHeight: 520,
    frame: false, backgroundMaterial: 'acrylic', backgroundColor: '#00000000',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, autoplayPolicy: 'no-user-gesture-required' }
  });
  win.setMenuBarVisibility(false);
  win.loadURL('http://127.0.0.1:' + port + '/');
});
app.on('window-all-closed', () => app.quit());
