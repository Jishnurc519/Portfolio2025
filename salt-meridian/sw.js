// The game moved to ../sand-wars/. This clears the copy that older visits kept.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('salt-meridian').then(() => self.registration.unregister())));
