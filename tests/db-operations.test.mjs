import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { setPrivateNoStore, setPublicContentCache } from "../src/lib/publicCache.ts";
import { fetchPublicBlogSummaries } from "../src/lib/publicBlogSummary.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const mockResponse = () => ({ ok: true, json: async () => ({ success: true, posts: [{ id: "one", publico: true }] }) });

test("concurrent article and footer requests share the same public read", async () => {
  let count = 0;
  const fakeFetch = async (url, opts) => {
    count++;
    assert.equal(url, "/api/public/blog-summary");
    assert.equal(opts.method, "GET");
    return mockResponse();
  };
  const [a, b] = await Promise.all([fetchPublicBlogSummaries(fakeFetch), fetchPublicBlogSummaries(fakeFetch)]);
  assert.deepEqual(a, b);
  assert.equal(count, 1);
  await fetchPublicBlogSummaries(fakeFetch);
  assert.equal(count, 2, "no persistent client cache");
});

test("failed shared requests can be retried", async () => {
  const failing = async () => ({ ok: false });
  await assert.rejects(fetchPublicBlogSummaries(failing));
  assert.equal((await fetchPublicBlogSummaries(async () => mockResponse())).length, 1);
});

test("malformed API responses fail safely", async () => {
  await assert.rejects(fetchPublicBlogSummaries(async () => ({ ok: true, json: async () => ({ success: true }) })));
});

test("public cache is short and private/error responses use no-store", () => {
  const headers = new Map();
  const res = { setHeader: (k,v) => headers.set(k,v) };
  setPrivateNoStore(res);
  assert.equal(headers.get("Cache-Control"), "private, no-store, max-age=0");
  setPublicContentCache(res);
  assert.equal(headers.get("Cache-Control"), "public, max-age=0, s-maxage=60, must-revalidate");
});

test("main public pages load only used models", () => {
  const expected = {
    "src/pages/index.tsx": ["banner", "testimonial"],
    "src/pages/contato.tsx": ["fAQ"],
    "src/pages/atuacao.tsx": [],
    "src/pages/sobre.tsx": [],
    "src/pages/blog/index.tsx": [],
  };
  for (const [path, models] of Object.entries(expected)) {
    const code = read(path);
    assert.deepEqual([...code.matchAll(/prisma\.(\w+)\.find\w+/g)].map(m => m[1]).sort(), models.sort(), path);
    assert.match(code, /loadPublicMenu\(\)/, path);
    assert.doesNotMatch(code, /new PrismaClient|\$disconnect/, path);
    assert.match(code, /setPrivateNoStore\(res\)/);
  }
});

test("public summary only selects published metadata and at most one image", () => {
  const api = read("src/pages/api/public/blog-summary.ts");
  assert.match(api, /where: \{ publico: true \}/);
  assert.match(api, /items: \{ take: 1/);
  assert.doesNotMatch(api, /description: true|detalhes: true|\.create\(|\.update\(|\.delete\(/);
  assert.match(api, /setPrivateNoStore\(res\)/);
  assert.match(api, /setPublicContentCache\(res\)/);
  for (const file of ["src/components/Footer.tsx", "src/components/Artigos.tsx"]) {
    assert.match(read(file), /fetchPublicBlogSummaries\(\)/);
    assert.doesNotMatch(read(file), /fetch\("\/api\/crud\/blog/);
  }
});

test("article detail rejects unpublished and missing posts before caching", () => {
  const code = read("src/pages/blog/[slug].tsx");
  assert.ok(code.indexOf("!post.publico") < code.indexOf("setPublicContentCache(context.res)"));
  assert.match(code, /return \{ notFound: true \}/);
  assert.match(code, /throw error/);
  assert.doesNotMatch(code, /new PrismaClient|\$disconnect/);
});
