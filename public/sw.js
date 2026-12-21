// Service worker de Cuerda Relojería: guarda los archivos con hash (_astro/: código, estilos, tipografías e imágenes
// optimizadas) para que la web abra rápido. Las páginas van siempre en vivo, así los cambios se ven al momento.
const CACHE = 'relojeria-cuerda-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/_astro/')) return
  event.respondWith(
    caches.match(request).then(
      (guardado) =>
        guardado ??
        fetch(request).then((respuesta) => {
          if (respuesta.ok) {
            const copia = respuesta.clone()
            caches.open(CACHE).then((c) => c.put(request, copia))
          }
          return respuesta
        }),
    ),
  )
})
