// The game lives at ../salt-meridian/. This clears the copy that earlier visits kept.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('sand-wars').then(() => self.registration.unregister())));
