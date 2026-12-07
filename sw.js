self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mhf-v2'))await caches.delete(k);await self.clients.claim();await self.registration.unregister();})()));
