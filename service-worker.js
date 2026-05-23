/* ═══ Conecta Viana — Service Worker ═══ */
const CACHE_NAME = 'conecta-v1';
const CORE_FILES = [
    './',
    './index.html',
    './marketplace.html',
    './vagas.html',
    './capacitacao.html',
    './carteirinha.html',
    './chamados.html',
    './reclamacao.html',
    './conecta-session.js',
    './conecta-realtime.js'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES).catch(() => {}))
    );
    self.skipWaiting();
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);
    // Não cacheia requisições ao Supabase (sempre online)
    if (url.host.includes('supabase.co') || url.host.includes('supabase.in')) {
        return;
    }
    // Network-first para HTMLs (sempre atualizado quando online)
    if (e.request.mode === 'navigate' || url.pathname.endsWith('.html')) {
        e.respondWith(
            fetch(e.request).then(resp => {
                const respCopy = resp.clone();
                caches.open(CACHE_NAME).then(c => c.put(e.request, respCopy)).catch(() => {});
                return resp;
            }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
        );
        return;
    }
    // Cache-first para outros recursos (CSS, JS, imagens)
    e.respondWith(
        caches.match(e.request).then(cached =>
            cached || fetch(e.request).then(resp => {
                if (resp.status === 200 && resp.type === 'basic') {
                    const respCopy = resp.clone();
                    caches.open(CACHE_NAME).then(c => c.put(e.request, respCopy)).catch(() => {});
                }
                return resp;
            }).catch(() => cached)
        )
    );
});
