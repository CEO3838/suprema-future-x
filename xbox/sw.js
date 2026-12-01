// X-BOX: nessuna copia dei dati sul dispositivo, serve solo per poter installare l'app
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});
