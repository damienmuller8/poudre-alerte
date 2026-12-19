// Godille : la page la plus récente vient du réseau ; sans connexion, la dernière gardée.
const CACHE = 'godille-2';
const BASE = ['./', './manifest.webmanifest', './icone-192.png', './icone-512.png', './icone-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copie = res.clone(); caches.open(CACHE).then(c => c.put(r, copie)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./'))));
});
// Alerte poudreuse (réglage de la page, copié dans « godille-reglages ») : une fois par jour, quand le téléphone le
// permet (app installée, Android), relire la page du jour et prévenir si une station attend assez de neige fraîche
// demain, les stations favorites d'abord. Neige fraîche comme dans la page : ce qui tombe de la veille 8 h au jour
// 8 h. Rien n'est envoyé.
self.addEventListener('periodicsync', e => { if (e.tag === 'neige') e.waitUntil(verifier()); });
async function verifier() {
  const reg = await caches.open('godille-reglages');
  const pr = await reg.match('./reglages-notif');
  if (!pr) return;
  const R = await pr.json();
  if (!(R.seuil > 0)) return;
  const res = await fetch('./', { cache: 'no-store' });
  if (!res.ok) return;
  const copie = res.clone();   // la page du jour reste lisible sans connexion
  caches.open(CACHE).then(c => c.put('./', copie)).catch(() => {});
  const m = (await res.text()).match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/);
  if (!m) return;
  const D = JSON.parse(m[1]);
  const t = new Date(Date.now() + 864e5), deux = n => String(n).padStart(2, '0');
  const demain = t.getFullYear() + '-' + deux(t.getMonth() + 1) + '-' + deux(t.getDate());
  const d = D[0].dates.indexOf(demain);
  if (d < 1) return;
  const vu = await reg.match('./notif-vue');
  if (vu && (await vu.text()) === demain) return;
  const l = D.filter(st => R.magic !== 'seul' || st.magic)
    .map(st => ({ nom: st.nom, cm: st.f8 ? st.f8[d] || 0 : Math.round((st.snow[d - 1] || 0) + 0.5 * (st.snow[d] || 0)) }))
    .filter(x => x.cm >= R.seuil).sort((a, b) => b.cm - a.cm);
  if (!l.length) return;
  const fav = R.favoris || [];   // les stations favorites d'abord
  l.sort((a, b) => fav.includes(b.nom) - fav.includes(a.nom));
  await reg.put('./notif-vue', new Response(demain));
  const n = l.length - 1;
  await self.registration.showNotification(l[0].cm + ' cm de neige fraîche prévus demain à ' + l[0].nom, {
    body: (n ? 'Et ' + n + ' autre' + (n > 1 ? 's stations' : ' station') + ' dès ' + R.seuil + ' cm. ' : '')
      + 'Prévisions MétéoSuisse.', icon: 'icone-192.png', tag: 'neige' });
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(ws => {
    for (const w of ws) if ('focus' in w) return w.focus();
    return self.clients.openWindow('./');
  }));
});
