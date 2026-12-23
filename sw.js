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
      // A página em si é sempre conferida com o servidor: sem isto, o navegador reaproveita a antiga por uns minutos.
      const resposta = await (request.mode === 'navigate' ? fetch(request.url, { cache: 'no-cache' }) : fetch(request));
      if (resposta.ok) await caixa.put(request, resposta.clone());
      return resposta;
    } catch {
      // ignoreVary: o servidor marca as respostas com "Vary: Origin", e sem isto o arquivo guardado não serve.
      return (await caixa.match(request, { ignoreVary: true, ignoreSearch: request.mode === 'navigate' })) ?? Response.error();
    }
  })());
});
