// 스트레칭 타이머 오프라인 작동 파일
// 수정본을 올릴 때 VERSION 숫자를 올리면 휴대폰의 앱이 새 파일로 바뀝니다.
const VERSION = 'v70';
const APP_CACHE = 'stretch-timer-app-' + VERSION;
const FONT_CACHE = 'stretch-timer-fonts';
const APP_FILES = [
  './', './index.html', './images.js?v=36', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP_CACHE).then(c => c.addAll(APP_FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // 이 앱의 옛 버전만 지움. 저장 공간은 같은 주소의 다른 앱(수업 타이머 등)과 함께 쓰므로 이름으로 구분
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('stretch-timer-') && k !== APP_CACHE && k !== FONT_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 글꼴: 저장된 것을 먼저 쓰고 뒤에서 갱신
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => {
        if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
        return r;
      }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 앱 화면: 저장된 화면을 바로 연다. 새 버전은 sw.js의 VERSION이 바뀌면 통째로 받아 두고, 앱이 새로고침을 안내한다
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(APP_CACHE)
      .then(c => c.match('./index.html'))
      .then(hit => hit || fetch(req, { cache: 'no-cache' })));
    return;
  }

  // 아이콘 등: 저장된 것 우선
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
