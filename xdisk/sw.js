// X-DISK: nessuna copia dei dati sul dispositivo. Serve per installare l'app e ricevere le notifiche della Presidenza.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { testo: e.data ? e.data.text() : '' }; }
  var n = Number(d.badge) || 0;
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titolo || 'Suprema Future X', { body: d.testo || 'Hai un nuovo messaggio dalla Presidenza', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'sfx-' + (d.url || ''), renotify: true, data: { url: d.url || './' } }),
    (self.navigator && self.navigator.setAppBadge) ? (n ? self.navigator.setAppBadge(n) : self.navigator.setAppBadge()).catch(function () {}) : Promise.resolve()
  ]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) { if (L[i].url.indexOf('/xdisk/') > -1 && 'focus' in L[i]) { L[i].navigate(url).catch(function () {}); return L[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
