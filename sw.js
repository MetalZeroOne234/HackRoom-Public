// Deixa o jogo abrir sem internet. Tenta a rede primeiro, para sempre pegar a versão nova.
const CAIXA = 'hackroom';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (ev) => {
  const { request } = ev;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  ev.respondWith((async () => {
    const caixa = await caches.open(CAIXA);
    try {
      const resposta = await fetch(request);
      if (resposta.ok) await caixa.put(request, resposta.clone());
      return resposta;
    } catch {
      // ignoreVary: o servidor marca as respostas com "Vary: Origin", e sem isto o arquivo guardado não serve.
      return (await caixa.match(request, { ignoreVary: true, ignoreSearch: request.mode === 'navigate' })) ?? Response.error();
    }
  })());
});
