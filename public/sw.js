// 오프라인 캐시 (ADR 0005): 네트워크 우선, 실패하면 캐시
// 사진 번역 글자 인식 파일(ocr/, ADR 0012)은 크고 바뀌지 않으므로 캐시 우선: 한 번 받으면 다시 받지 않는다
const CACHE = 'nihao-mate-v1'
const OCR_CACHE = 'nihao-mate-ocr-v1'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== OCR_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname.includes('/ocr/')) {
    e.respondWith(
      caches.open(OCR_CACHE).then((c) =>
        c.match(req).then((hit) => hit || fetch(req).then((res) => {
          if (res.ok) c.put(req, res.clone())
          return res
        })),
      ),
    )
    return
  }
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(req, copy))
        return res
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./'))),
  )
})
