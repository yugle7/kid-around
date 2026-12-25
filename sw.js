const APP_PREFIX = "kid-around";
const CACHE_VERSION = "3.14.12";
const CACHE = `${APP_PREFIX}_${CACHE_VERSION}`;

// Files of pics/ used by the catalogue and AREA_ART
const PICTURES = `
    animals babyLegs backDrawing ballGames birdFeeder blowing box calm cars catchBall chalk
    conversation cooking crafts crawl cruising dance experiment faceToFace fingers flamingo
    football grassFeet guess handShadow handSongs helping hideSeek ice inArms lava leaf milk
    mirror mirrorMe movement music nature onChest painting parkBlanket peekaboo pigeons
    planes planting pram pretend puddles puppets rattleOver reading reflection rollBall
    running sand shadows shop snow snowflake soapBubbles spoonWalk tableGames tower
    treasureBasket treasureMap tummyTime walk washToys water whichHand wind
`.trim().split(/\s+/);

const APP_SHELL = [
    "./",
    "index.html",
    "privacy.html",
    "styles.css",
    "script.js",
    "manifest.webmanifest",
    "manifest.ru.webmanifest",
    "data/activities.json",
    "sprite.svg",
    ...PICTURES.map((name) => `pics/${name}.webp`),
    "favicon.svg",
    "icons/icon-192.png",
    "icons/icon-512.png",
    "icons/icon-192-maskable.png",
    "icons/icon-512-maskable.png",
];

// Install: cache the application shell
self.addEventListener("install", (e) => {
    e.waitUntil(
        caches
            .open(CACHE)
            .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, {cache: "reload"}))))
            .then(() => self.skipWaiting()),
    );
});

// Activate: remove caches of previous versions
self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key.startsWith(APP_PREFIX) && key !== CACHE)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

// Stale-while-revalidate: answer from the cache at once and refresh it in the background.
// A new CACHE_VERSION makes the page reload itself (see INIT in script.js)
const staleWhileRevalidate = async (e) => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, {ignoreSearch: true});
    const fresh = fetch(e.request).then((response) => {
        if (response.ok) cache.put(e.request, response.clone());
        return response;
    });
    if (!cached) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return cached;
};

self.addEventListener("fetch", (e) => {
    const url = new URL(e.request.url);
    if (e.request.method !== "GET" || url.origin !== location.origin) return;
    e.respondWith(staleWhileRevalidate(e));
});
