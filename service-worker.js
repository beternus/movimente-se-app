
const CACHE = "movimente-se-v2";

const ARQUIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json"
];

// Instalação do Service Worker
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE)
            .then(cache => {
                return cache.addAll(ARQUIVOS);
            })
            .then(() => self.skipWaiting())
    );
});

// Ativação e remoção de caches antigos
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => {
                return Promise.all(
                    keys
                        .filter(key => key !== CACHE)
                        .map(key => caches.delete(key))
                );
            })
            .then(() => self.clients.claim())
    );
});

// Interceptação das requisições
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);

    // Ignora requisições externas
    if (url.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(cached => {

                // Retorna arquivo armazenado no cache
                if (cached) {
                    return cached;
                }

                // Busca arquivo na internet
                return fetch(event.request)
                    .then(response => {

                        if (response.ok) {
                            const copia = response.clone();

                            caches.open(CACHE)
                                .then(cache => {
                                    cache.put(event.request, copia);
                                });
                        }

                        return response;
                    })
                    .catch(() => {

                        // Página alternativa quando estiver offline
                        if (event.request.mode === "navigate") {
                            return caches.match("./index.html");
                        }

                        return Response.error();
                    });
            })
    );
});
