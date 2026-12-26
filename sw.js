// Godille: the latest page comes from the network; offline, the last one kept.
const CACHE = 'godille-3';   // new interface: the old page's cache is emptied (godille-reglages kept)
const SETTINGS = 'godille-reglages';   // alert settings and received notifications: kept from one version to the next
const BASE = ['./', './data.json', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== SETTINGS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
});
// Powder alert (a setting of the page, copied into "godille-reglages"): once a day, when the phone allows it
// (installed app, Android), read the day's data again and warn when a station expects enough fresh snow tomorrow,
// favourite stations first. Fresh snow as in the page: what falls from 8 am the day before to 8 am. Nothing is sent.
// Each alert is also kept on the phone for the bell of the page ("./notifs", 30 at most, 30 days). The open page asks
// for the same check ("verifier" message, with its data): the alert found then only goes to the bell, without a
// notification of the phone, since the app is on screen.
self.addEventListener('periodicsync', e => { if (e.tag === 'neige') e.waitUntil(check()); });
self.addEventListener('message', e => { const d = e.data || {}; if (d.verifier) e.waitUntil(check(d.verifier, d.reglages)); });
// The alert in the language of the page (R.langue, copied with the settings).
const TEXTS = {
  fr: { title: (cm, st) => cm + ' cm de neige fraîche prévus demain à ' + st, more: (n, cm) => 'Et ' + n + ' autre' + (n > 1 ? 's stations' : ' station') + ' dès ' + cm + ' cm. ', source: 'Prévisions MétéoSuisse.' },
  de: { title: (cm, st) => st + ': morgen ' + cm + ' cm Neuschnee', more: (n, cm) => 'Und ' + n + (n > 1 ? ' weitere Skigebiete' : ' weiteres Skigebiet') + ' ab ' + cm + ' cm. ', source: 'Vorhersage von MeteoSchweiz.' },
  en: { title: (cm, st) => st + ': ' + cm + ' cm of fresh snow tomorrow', more: (n, cm) => 'And ' + n + ' more resort' + (n > 1 ? 's' : '') + ' with ' + cm + ' cm or more. ', source: 'Forecast by MeteoSwiss.' },
};
async function inbox() {
  const r = await (await caches.open(SETTINGS)).match('./notifs');
  const l = r ? await r.json().catch(() => []) : [];
  return Array.isArray(l) ? l : [];
}
async function keep(l) {
  const limit = Date.now() - 30 * 864e5;
  l = l.filter(n => n.t > limit).slice(0, 30);
  await (await caches.open(SETTINGS)).put('./notifs', new Response(JSON.stringify(l), { headers: { 'Content-Type': 'application/json' } }));
  const n = l.filter(x => !x.lu).length;   // the number of unread ones on the icon, where the phone allows it
  if (self.navigator.setAppBadge) (n ? self.navigator.setAppBadge(n) : self.navigator.clearAppBadge()).catch(() => {});
}
async function check(data, settings) {
  const store = await caches.open(SETTINGS);
  let R = settings;
  if (!R) {
    const saved = await store.match('./reglages-notif');
    if (!saved) return;
    R = await saved.json();
  }
  if (!(R.seuil > 0)) return;
  let D;
  if (data) D = JSON.parse(data);
  else {
    const res = await fetch('./data.json', { cache: 'no-store' });
    if (!res.ok) return;
    const copy = res.clone();   // the day's data stays readable offline
    caches.open(CACHE).then(c => c.put('./data.json', copy)).catch(() => {});
    D = (await res.json()).stations;
    if (!Array.isArray(D)) return;
  }
  const t = new Date(Date.now() + 864e5), two = n => String(n).padStart(2, '0');
  const tomorrow = t.getFullYear() + '-' + two(t.getMonth() + 1) + '-' + two(t.getDate());
  const d = D[0].dates.indexOf(tomorrow);
  if (d < 1) return;
  const seen = await store.match('./notif-vue');
  if (seen && (await seen.text()) === tomorrow) return;
  const l = D.filter(st => R.magic !== 'seul' || st.magic)
    .map(st => ({ nom: st.nom, cm: st.f8 ? st.f8[d] || 0 : Math.round((st.snow[d - 1] || 0) + 0.5 * (st.snow[d] || 0)) }))
    .filter(x => x.cm >= R.seuil).sort((a, b) => b.cm - a.cm);
  if (!l.length) return;
  const fav = R.favoris || [];   // favourite stations first
  l.sort((a, b) => fav.includes(b.nom) - fav.includes(a.nom));
  await store.put('./notif-vue', new Response(tomorrow));
  const n = l.length - 1, id = 'neige-' + tomorrow;
  const say = TEXTS[R.langue] || TEXTS.fr, title = say.title(l[0].cm, l[0].nom), text = (n ? say.more(n, R.seuil) : '') + say.source;
  const b = await inbox();
  if (!b.some(x => x.id === id)) {
    b.unshift({ id, t: Date.now(), titre: title, texte: text, jour: tomorrow, st: l[0].nom, lu: false });
    await keep(b);
  }
  const ws = await self.clients.matchAll({ type: 'window' });
  ws.forEach(w => w.postMessage({ notifs: true }));
  if (ws.some(w => w.visibilityState === 'visible')) return;
  await self.registration.showNotification(title, { body: text, icon: 'icone-192.png', tag: 'neige', data: { id } });
}
// A notification touched: it is read, and the app opens on its station ("#notif=", read by the page).
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = (e.notification.data || {}).id;
  e.waitUntil((async () => {
    if (id) {
      const b = await inbox();
      b.forEach(x => { if (x.id === id) x.lu = true; });
      await keep(b);
    }
    const ws = await self.clients.matchAll({ type: 'window' });
    for (const w of ws) if ('focus' in w) { w.postMessage({ notifs: true, ouvrir: id }); return w.focus(); }
    return self.clients.openWindow('./' + (id ? '#notif=' + encodeURIComponent(id) : ''));
  })());
});
