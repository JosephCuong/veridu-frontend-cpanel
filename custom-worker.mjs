import openNextWorker, {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "./.open-next/worker.js";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

const BYPASS_PREFIXES = [
  "/api/",
  "/admin",
  "/ho-so",
  "/cai-dat",
  "/soan-bai",
  "/dang-nhap",
  "/dang-ky",
  "/quen-mat-khau",
  "/dat-lai-mat-khau",
  "/update-password",
  "/auth",
  "/go/",
  "/quiz/",
  "/khoa-hoc",
  "/sach-tranh/studio",
  "/tac-gia/dashboard",
  "/search",
  "/_next/",
];

const BYPASS_HEADERS = [
  "rsc",
  "next-router-prefetch",
  "next-router-state-tree",
  "next-router-segment-prefetch",
  "next-action",
  "authorization",
];

function isCacheEligibleRequest(request, url) {
  if (request.method !== "GET") return false;
  if (url.hostname !== "www.cruxveritatis.org") return false;
  if (url.search !== "") return false;

  const accept = request.headers.get("accept") || "";
  if (!accept.includes("text/html")) return false;

  for (const h of BYPASS_HEADERS) {
    if (request.headers.has(h)) return false;
  }

  const cookie = request.headers.get("cookie") || "";
  if (
    cookie.includes("veridu_auth_token") ||
    cookie.includes("veridu_refresh_token") ||
    cookie.includes("veridu_role_sig")
  ) {
    return false;
  }

  const path = url.pathname;
  for (const prefix of BYPASS_PREFIXES) {
    if (path === prefix || path.startsWith(prefix)) return false;
  }

  return true;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const eligible = isCacheEligibleRequest(request, url);

    if (!eligible) {
      return openNextWorker.fetch(request, env, ctx);
    }

    const cache = caches.default;
    const cacheKey = new Request(url.origin + url.pathname, { method: "GET" });

    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const hitHeaders = new Headers(cached.headers);
        hitHeaders.set("CF-Cache-Status", "HIT");
        hitHeaders.set("X-Edge-Cache", "HIT");
        return new Response(cached.body, {
          status: cached.status,
          statusText: cached.statusText,
          headers: hitHeaders,
        });
      }
    } catch {
      // Fail open to origin if Cache API errors
    }

    const res = await openNextWorker.fetch(request, env, ctx);
    const contentType = res.headers.get("content-type") || "";
    const cacheControl = res.headers.get("cache-control") || "";
    const hasSetCookie = res.headers.has("set-cookie");
    const sMaxMatch = cacheControl.match(/s-maxage=(\d+)/i);

    const canStore =
      res.status === 200 &&
      contentType.includes("text/html") &&
      !hasSetCookie &&
      !cacheControl.includes("private") &&
      !cacheControl.includes("no-store") &&
      sMaxMatch !== null;

    if (!canStore) {
      return res;
    }

    const rawTtl = parseInt(sMaxMatch[1], 10);
    const edgeTtl = Math.min(1800, Math.max(60, isNaN(rawTtl) ? 300 : rawTtl));

    const [bodyForClient, bodyForCache] = res.body
      ? res.body.tee()
      : [null, null];

    if (bodyForCache) {
      const cacheHeaders = new Headers(res.headers);
      cacheHeaders.delete("vary");
      cacheHeaders.set("Vary", "Accept-Encoding");
      cacheHeaders.set(
        "Cache-Control",
        `public, max-age=60, s-maxage=${edgeTtl}, stale-while-revalidate=86400`
      );
      cacheHeaders.set("X-Edge-Cache", "HIT");

      ctx.waitUntil(
        cache
          .put(
            cacheKey,
            new Response(bodyForCache, { status: 200, headers: cacheHeaders })
          )
          .catch(() => {})
      );
    }

    const clientHeaders = new Headers(res.headers);
    clientHeaders.set("CF-Cache-Status", "MISS");
    clientHeaders.set("X-Edge-Cache", "MISS");
    return new Response(bodyForClient, {
      status: res.status,
      statusText: res.statusText,
      headers: clientHeaders,
    });
  },
};
